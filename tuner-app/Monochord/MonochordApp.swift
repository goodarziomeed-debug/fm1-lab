import SwiftUI

@main
struct MonochordApp: App {
    var body: some Scene {
        WindowGroup {
            TunerView()
                .ignoresSafeArea()
                #if os(macOS)
                .frame(minWidth: 420, minHeight: 640)
                #endif
        }
        #if os(macOS)
        .defaultSize(width: 1180, height: 800)
        #endif
    }
}
