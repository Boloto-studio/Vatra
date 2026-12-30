import java.awt.*;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.security.*;
import java.time.Duration;
import java.util.*;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.zip.*;
import javax.imageio.ImageIO;
import javax.swing.*;

/**
 * Runs before every start of the game (Prism's "pre-launch command") and brings Vatra up to date: reads the list of files, downloads only what changed, and only
 * then puts it in place, so a broken connection never leaves half a pack. Without internet the game starts as it is.
 *
 * The list has one entry per line, parts separated by tabs:
 *   V version | U sha1 size url (the updater itself) | F sha1 size url path | Z sha1 size url name (a zip of small files), followed by its files: f sha1 path
 *
 * A player's own changes stay: a file is only written when it's missing or when Vatra's version of it changed since the last update.
 */
public final class VatraUpdater {
    private record Item(String kind, String sha, long size, String url, String path) {}

    private static final int AT_ONCE = 6, TRIES = 4;
    private static final HttpClient WEB = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).connectTimeout(Duration.ofSeconds(20)).build();

    private final Path game, own, state;
    private final Window window = new Window();

    private VatraUpdater(Path game) {
        this.game = game;
        this.own = game.resolve(".vatra");
        this.state = own.resolve("installed.txt");
    }

    /** @param args address of the list; "inner" when a newer updater was started by an older one */
    public static void main(String[] args) throws Exception {
        String folder = System.getenv("INST_MC_DIR");
        VatraUpdater updater = new VatraUpdater(Path.of(folder == null ? "." : folder).toAbsolutePath().normalize());
        System.exit(updater.run(args[0], args.length > 1));
    }

    private int run(String address, boolean inner) throws Exception {
        Files.createDirectories(own);
        try {
            window.say("Looking for updates...", -1);
            List<String> list = List.of(new String(read(address), "UTF-8").split("\r?\n"));
            Item newer = list.stream().filter(l -> l.startsWith("U\t")).map(VatraUpdater::item).findFirst().orElse(null);
            if (newer != null && !inner && !newer.sha.equals(mine())) {
                Path jar = own.resolve("updater-" + newer.sha.substring(0, 12) + ".jar");
                if (!Files.exists(jar)) download(newer, jar, new AtomicLong());
                window.close();
                try (URLClassLoader loader = new URLClassLoader(new URL[] {jar.toUri().toURL()}, ClassLoader.getPlatformClassLoader())) {
                    loader.loadClass("VatraUpdater").getMethod("main", String[].class).invoke(null, (Object) new String[] {address, "inner"});
                }
                return 0;
            }
            update(list);
            window.close();
            return 0;
        } catch (Exception problem) {
            problem.printStackTrace();
            if (Files.exists(state)) {
                System.out.println("Vatra: could not update, starting the version that's here.");
                window.close();
                return 0;
            }
            window.fail("Vatra couldn't be downloaded.\n\n" + reason(problem) + "\n\nWhat already arrived is kept: press Play to go on from there.");
            return 1;
        }
    }

    private static String reason(Throwable problem) {
        if (problem instanceof ExecutionException && problem.getCause() != null) problem = problem.getCause();
        if (problem instanceof FileSystemException) return "A file couldn't be written. Is the disk full, or is Vatra already running?\n" + problem.getMessage();
        if (problem instanceof ConnectException || problem instanceof HttpTimeoutException) return "There's no connection to the download server. Check your internet.";
        return String.valueOf(problem.getMessage());
    }

    private static Item item(String line) {
        String[] p = line.split("\t");
        return new Item(p[0], p[1], Long.parseLong(p[2]), p[3], p[4]);
    }

    // ---- updating

    private void update(List<String> list) throws Exception {
        String version = "";
        List<Item> items = new ArrayList<>();
        Map<String, String> wanted = new LinkedHashMap<>();        // path: sha1
        Map<Item, Map<String, String>> zips = new LinkedHashMap<>();
        Item zip = null;
        for (String line : list) {
            String[] p = line.split("\t");
            switch (p[0]) {
                case "V" -> version = p[1];
                case "F" -> {
                    items.add(item(line));
                    wanted.put(p[4], p[1]);
                }
                case "Z" -> zips.put(zip = item(line), new LinkedHashMap<>());
                case "f" -> {
                    zips.get(zip).put(p[2], p[1]);
                    wanted.put(p[2], p[1]);
                }
                default -> {}
            }
        }
        if (wanted.isEmpty()) throw new IOException("The list of files is empty.");
        for (String path : wanted.keySet()) at(path);

        Map<String, String> before = new HashMap<>();
        if (Files.exists(state)) for (String line : Files.readAllLines(state)) {
            String[] p = line.split("\t");
            if (p.length == 2) before.put(p[1], p[0]);
        }

        List<Item> get = new ArrayList<>();
        for (Item each : items) if (needed(each.path, each.sha, before)) get.add(each);
        for (var each : zips.entrySet()) if (each.getValue().entrySet().stream().anyMatch(f -> needed(f.getKey(), f.getValue(), before))) get.add(each.getKey());

        Path parts = Files.createDirectories(own.resolve("downloads"));
        long all = get.stream().mapToLong(Item::size).sum();
        AtomicLong done = new AtomicLong();
        if (!get.isEmpty()) {
            System.out.println("Vatra " + version + ": " + get.size() + " downloads, " + all / 1_000_000 + " MB");
            ExecutorService pool = Executors.newFixedThreadPool(AT_ONCE);
            try {
                CompletionService<Void> jobs = new ExecutorCompletionService<>(pool);
                Set<String> asked = new HashSet<>();
                int count = 0;
                for (Item each : get) if (asked.add(each.sha)) {
                    jobs.submit(() -> {
                        download(each, parts.resolve(each.sha), done);
                        return null;
                    });
                    count++;
                }
                boolean first = before.isEmpty();
                while (count > 0) {
                    Future<Void> one = jobs.poll(200, TimeUnit.MILLISECONDS);
                    if (one != null) {
                        one.get();
                        count--;
                    }
                    window.say((first ? "Downloading Vatra: " : "Updating Vatra: ") + done.get() / 1_000_000 + " of " + all / 1_000_000 + " MB", all == 0 ? -1 : (int) (done.get() * 1000 / all));
                }
            } finally {
                pool.shutdownNow();
            }
        }

        // everything is here: now change the game
        window.say("Putting everything in place...", -1);
        for (String old : before.keySet()) if (!wanted.containsKey(old)) Files.deleteIfExists(at(old));
        for (Item each : get) {
            Path part = parts.resolve(each.sha);
            if (each.kind.equals("F")) {
                put(new BufferedInputStream(Files.newInputStream(part)), at(each.path));
                continue;
            }
            try (ZipFile file = new ZipFile(part.toFile())) {
                for (var f : zips.get(each).entrySet()) if (needed(f.getKey(), f.getValue(), before)) put(file.getInputStream(file.getEntry(f.getKey())), at(f.getKey()));
            }
        }
        firstTime("options.default.txt", "options.txt");
        firstTime("servers.default.dat", "servers.dat");

        StringBuilder text = new StringBuilder();
        wanted.forEach((path, sha) -> text.append(sha).append('\t').append(path).append('\n'));
        Path fresh = own.resolve("installed.new");
        Files.writeString(fresh, text);
        Files.move(fresh, state, StandardCopyOption.REPLACE_EXISTING);
        try (var left = Files.list(parts)) {
            for (Path part : left.toList()) Files.deleteIfExists(part);
        }
        System.out.println("Vatra " + version + " is ready.");
    }

    private boolean needed(String path, String sha, Map<String, String> before) {
        Path file = at(path);
        if (!Files.exists(file)) return true;
        String had = before.get(path);
        if (sha.equals(had)) return false;
        // unknown until now, for example after an interrupted first installation
        return had != null || !sha.equals(sha(file));
    }

    /** Where a file of the list belongs; never outside the game's folder. */
    private Path at(String path) {
        Path to = game.resolve(path).normalize();
        if (!to.startsWith(game) || to.equals(game)) throw new IllegalArgumentException("Bad path in the list: " + path);
        return to;
    }

    private static void put(InputStream from, Path to) throws IOException {
        Files.createDirectories(to.getParent());
        Path fresh = to.resolveSibling(to.getFileName() + ".vatra-new");
        try (from) {
            Files.copy(from, fresh, StandardCopyOption.REPLACE_EXISTING);
        }
        Files.move(fresh, to, StandardCopyOption.REPLACE_EXISTING);
    }

    private void firstTime(String from, String to) throws IOException {
        if (Files.exists(game.resolve(from)) && !Files.exists(game.resolve(to))) Files.copy(game.resolve(from), game.resolve(to));
    }

    // ---- downloading

    private static HttpRequest ask(String address) {
        return HttpRequest.newBuilder(URI.create(address)).timeout(Duration.ofMinutes(20)).header("User-Agent", "Vatra-Updater").build();
    }

    private static byte[] read(String address) throws Exception {
        for (int k = 1; ; k++) {
            try {
                HttpResponse<byte[]> answer = WEB.send(ask(address), HttpResponse.BodyHandlers.ofByteArray());
                if (answer.statusCode() != 200) throw new IOException("The download server answered " + answer.statusCode() + ".");
                return answer.body();
            } catch (IOException problem) {
                if (k == 2) throw problem;
                Thread.sleep(1500);
            }
        }
    }

    private static void download(Item item, Path to, AtomicLong done) throws Exception {
        if (Files.exists(to) && item.sha.equals(sha(to))) {
            done.addAndGet(item.size);
            return;
        }
        Path part = to.resolveSibling(to.getFileName() + ".part");
        for (int k = 1; ; k++) {
            long got = 0;
            try {
                HttpResponse<InputStream> answer = WEB.send(ask(item.url), HttpResponse.BodyHandlers.ofInputStream());
                try (InputStream in = answer.body(); OutputStream out = new BufferedOutputStream(Files.newOutputStream(part))) {
                    if (answer.statusCode() != 200) throw new IOException("Couldn't download " + item.path + " (" + answer.statusCode() + ").");
                    byte[] some = new byte[65536];
                    for (int n; (n = in.read(some)) > 0; ) {
                        out.write(some, 0, n);
                        got += n;
                        done.addAndGet(n);
                    }
                }
                if (!item.sha.equals(sha(part))) throw new IOException(item.path + " arrived damaged.");
                Files.move(part, to, StandardCopyOption.REPLACE_EXISTING);
                return;
            } catch (IOException problem) {
                done.addAndGet(-got);
                if (k == TRIES) throw problem;
                System.out.println("Trying again: " + problem.getMessage());
                Thread.sleep(1500L * k);
            }
        }
    }

    private static String sha(Path file) {
        try (InputStream in = Files.newInputStream(file)) {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] some = new byte[65536];
            for (int n; (n = in.read(some)) > 0; ) digest.update(some, 0, n);
            return HexFormat.of().formatHex(digest.digest());
        } catch (IOException | NoSuchAlgorithmException problem) {
            return "";
        }
    }

    private static String mine() throws Exception {
        return sha(Path.of(VatraUpdater.class.getProtectionDomain().getCodeSource().getLocation().toURI()));
    }

    // ---- the little window

    private static final class Window {
        private JFrame frame;
        private JLabel text;
        private JProgressBar bar;
        private String said = "";

        void say(String what, int thousandths) {
            if (GraphicsEnvironment.isHeadless()) {
                if (thousandths < 0) System.out.println(what);
                return;
            }
            SwingUtilities.invokeLater(() -> {
                if (frame == null) make();
                if (!what.equals(said)) text.setText(said = what);
                bar.setIndeterminate(thousandths < 0);
                if (thousandths >= 0) bar.setValue(thousandths);
            });
        }

        private void make() {
            Color wood = new Color(0x24150D), cream = new Color(0xF3DFC1);
            frame = new JFrame("Vatra");
            JPanel page = new JPanel(new BorderLayout(0, 14));
            page.setBackground(wood);
            page.setBorder(BorderFactory.createEmptyBorder(22, 30, 24, 30));
            try (InputStream in = VatraUpdater.class.getResourceAsStream("/logo.png")) {
                if (in != null) {
                    Image logo = ImageIO.read(in);
                    frame.setIconImage(logo);
                    page.add(new JLabel(new ImageIcon(logo.getScaledInstance(150, 150, Image.SCALE_SMOOTH))), BorderLayout.NORTH);
                }
            } catch (IOException ignored) {}
            text = new JLabel(" ", SwingConstants.CENTER);
            text.setForeground(cream);
            text.setFont(new Font(Font.SANS_SERIF, Font.PLAIN, 15));
            page.add(text, BorderLayout.CENTER);
            bar = new JProgressBar(0, 1000);
            bar.setPreferredSize(new Dimension(360, 16));
            bar.setForeground(new Color(0xD9772B));
            bar.setBackground(new Color(0x3A2416));
            bar.setBorderPainted(false);
            page.add(bar, BorderLayout.SOUTH);
            frame.setContentPane(page);
            frame.pack();
            frame.setResizable(false);
            frame.setLocationRelativeTo(null);
            frame.setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);
            frame.setVisible(true);
        }

        void close() {
            if (!GraphicsEnvironment.isHeadless()) SwingUtilities.invokeLater(() -> {
                if (frame != null) frame.dispose();
            });
        }

        void fail(String what) {
            System.out.println(what);
            if (!GraphicsEnvironment.isHeadless()) JOptionPane.showMessageDialog(frame, what, "Vatra", JOptionPane.WARNING_MESSAGE);
        }
    }
}
