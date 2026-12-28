import SwiftUI
import WebKit

/// Shows the tuner, which is one self-contained page inside the app. Nothing is loaded from the network.
final class TunerDelegate: NSObject, WKUIDelegate, WKNavigationDelegate {
    // iOS and macOS ask the person themselves, so the page does not need to ask a second time.
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(type == .microphone && frame.isMainFrame ? .grant : .deny)
    }

    // Source links open in the browser.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard action.navigationType == .linkActivated, let url = action.request.url else {
            decisionHandler(.allow)
            return
        }
        #if os(macOS)
        NSWorkspace.shared.open(url)
        #else
        UIApplication.shared.open(url)
        #endif
        decisionHandler(.cancel)
    }

    // If the system clears the page from memory, put it back.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        TunerDelegate.load(webView)
    }

    #if DEBUG
    // Only for the build robot: presses Listen and reports what the page says.
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard ProcessInfo.processInfo.environment["MONO_TEST"] == "1" else { return }
        let state = "JSON.stringify({secure:isSecureContext,mic:!!navigator.mediaDevices,art:!!document.querySelector('#aim'),word:document.querySelector('#word').textContent,listening:document.querySelector('#mic').getAttribute('aria-pressed'),toast:document.querySelector('#toast').textContent})"
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) { webView.evaluateJavaScript("document.querySelector('#mic').click()") }
        for wait in [3.0, 10.0] {
            DispatchQueue.main.asyncAfter(deadline: .now() + wait) {
                webView.evaluateJavaScript(state) { value, error in print("MONOTEST", value ?? String(describing: error)); fflush(stdout) }
            }
        }
    }
    #endif

    #if os(macOS)
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.begin { completionHandler($0 == .OK ? panel.urls : nil) }
    }
    #endif

    static func make(_ delegate: TunerDelegate) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        #if os(iOS)
        config.allowsInlineMediaPlayback = true
        #endif
        let view = WKWebView(frame: .zero, configuration: config)
        view.uiDelegate = delegate
        view.navigationDelegate = delegate
        #if os(iOS)
        view.scrollView.isScrollEnabled = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        #endif
        load(view)
        return view
    }

    // The https address gives the page a secure origin, which the microphone and saved tunings need. It is never fetched.
    static func load(_ view: WKWebView) {
        guard let file = Bundle.main.url(forResource: "index", withExtension: "html"),
              let html = try? String(contentsOf: file, encoding: .utf8) else { return }
        view.loadHTMLString(html, baseURL: URL(string: "https://tuner.proteinmonochord.net/"))
    }
}

#if os(macOS)
struct TunerView: NSViewRepresentable {
    func makeCoordinator() -> TunerDelegate { TunerDelegate() }
    func makeNSView(context: Context) -> WKWebView { TunerDelegate.make(context.coordinator) }
    func updateNSView(_ view: WKWebView, context: Context) {}
}
#else
struct TunerView: UIViewRepresentable {
    func makeCoordinator() -> TunerDelegate { TunerDelegate() }
    func makeUIView(context: Context) -> WKWebView { TunerDelegate.make(context.coordinator) }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
#endif
