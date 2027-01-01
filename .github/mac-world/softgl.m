// Only for the test on GitHub's Macs, which have no graphics card: lets a game window use macOS's software OpenGL by leaving out "must be accelerated".
#import <AppKit/AppKit.h>
#import <objc/runtime.h>
static id (*original)(id, SEL, const NSOpenGLPixelFormatAttribute *);
static id soft(id self, SEL cmd, const NSOpenGLPixelFormatAttribute *in) {
    NSOpenGLPixelFormatAttribute out[64]; int n = 0;
    for (int i = 0; in[i] && n < 60; i++) {
        NSOpenGLPixelFormatAttribute a = in[i];
        if (a == NSOpenGLPFAAccelerated || a == NSOpenGLPFAClosestPolicy) continue;
        out[n++] = a;
        if (a == NSOpenGLPFAColorSize || a == NSOpenGLPFAAlphaSize || a == NSOpenGLPFADepthSize || a == NSOpenGLPFAStencilSize || a == NSOpenGLPFAAccumSize || a == NSOpenGLPFAAuxBuffers
            || a == NSOpenGLPFASampleBuffers || a == NSOpenGLPFASamples || a == NSOpenGLPFAOpenGLProfile || a == NSOpenGLPFARendererID || a == NSOpenGLPFAScreenMask) out[n++] = in[++i];
    }
    out[n++] = NSOpenGLPFAAllowOfflineRenderers; out[n] = 0;
    id made = original(self, cmd, out);
    fprintf(stderr, "softgl: %s\n", made ? "window format found" : "no window format");
    return made;
}
__attribute__((constructor)) static void start(void) {
    Method m = class_getInstanceMethod([NSOpenGLPixelFormat class], @selector(initWithAttributes:));
    original = (void *)method_setImplementation(m, (IMP)soft);
}
