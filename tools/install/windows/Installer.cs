// Installs Vatra on Windows with one click: Prism Launcher (portable, in its own folder, so an existing Prism isn't touched), a "Vatra" instance in it and shortcuts.
// The pack itself is downloaded by the updater when the game starts. Running it again repairs the installation; worlds and settings stay.
// Built by .github/workflows/installer.yml with the C# compiler every Windows has (C# 5: no newer syntax).
//   Vatra-Setup.exe [/quiet] [/folder PATH] [/list ADDRESS]     quiet: no window, no shortcuts, doesn't start the game (for tests)
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Vatra")]
[assembly: AssemblyProduct("Vatra")]
[assembly: AssemblyCompany("Boloto Studio")]

static class Installer {
    const string Prism = "https://github.com/PrismLauncher/PrismLauncher/releases/download/12.0.0/PrismLauncher-Windows-MinGW-w64-Portable-12.0.0.zip";
    const string PrismSha = "5bbcca31731ec5e267e8492899f51f983b4ee2ba79e220d1ba467c651073e593";
    static string list = "https://github.com/Boloto-studio/Vatra/releases/download/testers/vatra.txt";
    static string home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Vatra");
    static Action<string, int> say = delegate(string what, int percent) { Console.WriteLine(what); };

    [STAThread]
    static int Main(string[] args) {
        ServicePointManager.SecurityProtocol = (SecurityProtocolType) 3072; // TLS 1.2, off by default on older Windows 10
        bool quiet = false;
        for (int i = 0; i < args.Length; i++) {
            if (args[i] == "/quiet") quiet = true;
            else if (args[i] == "/folder") home = Path.GetFullPath(args[++i]);
            else if (args[i] == "/list") list = args[++i];
        }
        if (quiet) {
            try { Install(false); return 0; }
            catch (Exception problem) { Console.Error.WriteLine(problem); return 1; }
        }
        Application.EnableVisualStyles();
        Application.Run(new Window());
        return 0;
    }

    public static void Install(bool forReal) {
        if (!Environment.Is64BitOperatingSystem) throw new Exception("Vatra needs a 64-bit Windows.");
        Directory.CreateDirectory(home);
        string prism = Path.Combine(home, "prism"), exe = Path.Combine(prism, "prismlauncher.exe"), instance = Path.Combine(prism, "instances", "Vatra");
        if (forReal && Running(exe)) throw new Exception("Vatra's launcher is open. Close it and the game, then try again.");
        if (new DriveInfo(Path.GetPathRoot(home)).AvailableFreeSpace < 6L * 1000 * 1000 * 1000) throw new Exception("Vatra needs about 6 GB of free space on drive " + Path.GetPathRoot(home));

        if (!File.Exists(exe) || !File.Exists(Path.Combine(prism, "vatra-ready.txt"))) {
            string zip = Path.Combine(home, "prism.zip");
            Download(Prism, zip, "Downloading the launcher");
            if (Hash(SHA256.Create(), zip) != PrismSha) { File.Delete(zip); throw new Exception("The launcher's download arrived damaged. Please try again."); }
            say("Unpacking the launcher...", -1);
            Unzip(zip, prism);
            File.Delete(zip);
            File.WriteAllText(Path.Combine(prism, "vatra-ready.txt"), "Prism Launcher 12.0.0");
        }
        // only the first time: later it's the player's
        string settings = Path.Combine(prism, "prismlauncher.cfg");
        if (!File.Exists(settings)) File.WriteAllText(settings, "[General]\nConfigVersion=1.3\nLanguage=en_US\nApplicationTheme=dark\nIconTheme=pe_colored\nAutomaticJavaDownload=true\nAutomaticJavaSwitch=true\n"
            + "UserAskedAboutAutomaticJavaDownload=true\nIgnoreJavaWizard=true\nCloseAfterLaunch=false\n");

        say("Setting up Vatra...", -1);
        Directory.CreateDirectory(Path.Combine(instance, "minecraft"));
        string text = null, jar = Path.Combine(instance, "vatra-updater.jar");
        using (WebClient web = Web()) text = web.DownloadString(list);
        foreach (string line in text.Split('\n')) {
            string[] p = line.TrimEnd('\r').Split('\t');
            if (p[0] != "U") continue;
            Download(p[3], jar + ".new", "Downloading the updater");
            if (Hash(SHA1.Create(), jar + ".new") != p[1]) throw new Exception("The updater's download arrived damaged. Please try again.");
            if (File.Exists(jar)) File.Delete(jar);
            File.Move(jar + ".new", jar);
        }
        if (!File.Exists(jar)) throw new Exception("The download server has no updater.");
        string config = Path.Combine(instance, "instance.cfg");
        if (!File.Exists(config)) {
            File.WriteAllText(config, "[General]\nConfigVersion=1.3\nInstanceType=OneSix\nname=Vatra\niconKey=vatra\nOverrideMemory=true\nMinMemAlloc=1024\nMaxMemAlloc=" + Memory()
                + "\nOverrideCommands=true\nPreLaunchCommand=\"\\\"$INST_JAVA\\\" -jar \\\"$INST_DIR/vatra-updater.jar\\\" " + list + "\"\n");
        }
        File.WriteAllBytes(Path.Combine(instance, "mmc-pack.json"), Resource("mmc-pack.json"));
        Directory.CreateDirectory(Path.Combine(prism, "icons"));
        File.WriteAllBytes(Path.Combine(prism, "icons", "vatra.png"), Resource("logo.png"));
        string icon = Path.Combine(home, "vatra.ico");
        File.WriteAllBytes(icon, Resource("vatra.ico"));
        if (!forReal) return;

        Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Vatra.lnk"), exe, prism, icon);
        Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Vatra.lnk"), exe, prism, icon);
        Process.Start(new ProcessStartInfo(exe, "--launch Vatra") { WorkingDirectory = prism, UseShellExecute = false });
    }

    static bool Running(string exe) {
        foreach (Process each in Process.GetProcessesByName("prismlauncher")) {
            try { if (string.Equals(each.MainModule.FileName, exe, StringComparison.OrdinalIgnoreCase)) return true; } catch (Exception) { }
        }
        return false;
    }

    /** Megabytes for the game: 5 GB is what Vatra is tested with. */
    static int Memory() {
        double gb = new Microsoft.VisualBasic.Devices.ComputerInfo().TotalPhysicalMemory / 1e9;
        return gb > 23 ? 8192 : gb > 11 ? 5120 : 4096;
    }

    static void Shortcut(string where, string exe, string folder, string icon) {
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        dynamic link = shell.CreateShortcut(where);
        link.TargetPath = exe;
        link.Arguments = "--launch Vatra";
        link.WorkingDirectory = folder;
        link.IconLocation = icon;
        link.Description = "Play Vatra";
        link.Save();
    }

    static byte[] Resource(string name) {
        using (Stream from = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (MemoryStream to = new MemoryStream()) { from.CopyTo(to); return to.ToArray(); }
    }

    static WebClient Web() {
        WebClient web = new WebClient();
        web.Encoding = Encoding.UTF8;
        web.Headers[HttpRequestHeader.UserAgent] = "Vatra-Setup";
        return web;
    }

    static void Download(string from, string to, string what) {
        for (int attempt = 1; ; attempt++) {
            try {
                HttpWebRequest ask = (HttpWebRequest) WebRequest.Create(from);
                ask.UserAgent = "Vatra-Setup";
                ask.Timeout = ask.ReadWriteTimeout = 30000;
                using (WebResponse answer = ask.GetResponse())
                using (Stream input = answer.GetResponseStream())
                using (FileStream output = File.Create(to)) {
                    long all = answer.ContentLength, got = 0;
                    int said = -1;
                    byte[] some = new byte[65536];
                    for (int n; (n = input.Read(some, 0, some.Length)) > 0; ) {
                        output.Write(some, 0, n);
                        got += n;
                        int now = all > 0 ? (int) (got * 100 / all) : -1;
                        if (now != said) say(what + "...", said = now);
                    }
                    if (all > 0 && got != all) throw new IOException("The download stopped early.");
                }
                return;
            } catch (Exception problem) {
                if (attempt == 3) throw new Exception("Couldn't download the files. Check your internet connection.\n\n" + problem.Message);
                Thread.Sleep(1500);
            }
        }
    }

    static void Unzip(string zip, string to) {
        string root = Path.GetFullPath(to) + Path.DirectorySeparatorChar;
        using (ZipArchive file = ZipFile.OpenRead(zip)) foreach (ZipArchiveEntry each in file.Entries) {
            string path = Path.GetFullPath(Path.Combine(to, each.FullName));
            if (!path.StartsWith(root, StringComparison.OrdinalIgnoreCase)) throw new Exception("The launcher's download is broken.");
            if (each.Name == "") { Directory.CreateDirectory(path); continue; }
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            each.ExtractToFile(path, true);
        }
    }

    static string Hash(HashAlgorithm kind, string file) {
        using (FileStream input = File.OpenRead(file)) return BitConverter.ToString(kind.ComputeHash(input)).Replace("-", "").ToLowerInvariant();
    }

    sealed class Window : Form {
        readonly Label text = new Label();
        readonly Panel track = new Panel(), fill = new Panel();
        readonly Button button = new Button();

        public Window() {
            Color wood = Color.FromArgb(0x24, 0x15, 0x0D), cream = Color.FromArgb(0xF3, 0xDF, 0xC1);
            Text = "Vatra";
            using (MemoryStream s = new MemoryStream(Resource("vatra.ico"))) Icon = new Icon(s);
            BackColor = wood;
            AutoScaleMode = AutoScaleMode.Dpi;
            AutoScaleDimensions = new SizeF(96, 96);
            ClientSize = new Size(440, 420);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            PictureBox logo = new PictureBox { Image = Image.FromStream(new MemoryStream(Resource("logo.png"))), SizeMode = PictureBoxSizeMode.Zoom, Bounds = new Rectangle(125, 22, 190, 190) };
            text.SetBounds(24, 222, 392, 96);
            text.TextAlign = ContentAlignment.MiddleCenter;
            text.ForeColor = cream;
            text.Font = new Font("Segoe UI", 10.5f);
            text.Text = "This installs Vatra and the launcher it needs.\n\nAfterwards you only sign in with the Microsoft account you play Minecraft with. The first start downloads about 1.5 GB.";
            track.SetBounds(40, 330, 360, 12);
            track.BackColor = Color.FromArgb(0x3A, 0x24, 0x16);
            track.Visible = false;
            fill.SetBounds(0, 0, 0, 12);
            fill.BackColor = Color.FromArgb(0xD9, 0x77, 0x2B);
            track.Controls.Add(fill);
            button.SetBounds(130, 356, 180, 42);
            button.Text = "Install";
            button.FlatStyle = FlatStyle.Flat;
            button.FlatAppearance.BorderColor = Color.FromArgb(0xD9, 0x9A, 0x4A);
            button.BackColor = Color.FromArgb(0x8E, 0x24, 0x24);
            button.ForeColor = cream;
            button.Font = new Font("Segoe UI Semibold", 11.5f);
            button.Click += delegate { Begin(); };
            Controls.AddRange(new Control[] { logo, text, track, button });
            AcceptButton = button;
        }

        void Begin() {
            button.Visible = false;
            track.Visible = true;
            say = delegate(string what, int percent) {
                if (IsHandleCreated) BeginInvoke((Action) delegate {
                    text.Text = what;
                    fill.Width = percent < 0 ? track.Width : track.Width * percent / 100;
                    fill.Height = track.Height;
                });
            };
            Thread work = new Thread(delegate() {
                string problem = null;
                try { Install(true); } catch (Exception e) { problem = e.Message; }
                BeginInvoke((Action) delegate { Done(problem); });
            });
            work.IsBackground = true;
            work.SetApartmentState(ApartmentState.STA);
            work.Start();
        }

        void Done(string problem) {
            track.Visible = false;
            if (problem != null) {
                text.Text = problem;
                button.Text = "Try again";
                button.Visible = true;
                return;
            }
            text.Text = "Vatra is installed. Sign in when the launcher asks, then the game downloads and starts by itself.\n\nNext time, open Vatra from your desktop.";
            button.Text = "Close";
            Button close = new Button { Text = "Close", Bounds = button.Bounds, FlatStyle = FlatStyle.Flat, BackColor = button.BackColor, ForeColor = button.ForeColor, Font = button.Font };
            close.Click += delegate { Close(); };
            Controls.Remove(button);
            Controls.Add(close);
        }
    }
}
