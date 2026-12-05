import UIKit
import Capacitor

// The app's web view controller (Main.storyboard). Registers the in-app plugins that live in this target rather than
// in an npm package: NavVoice (spoken directions) and WatchBridge (Apple Watch), both in NavPlugins.swift, and NavLive
// (the directions Live Activity + Siri commands, NavLive.swift / SiriIntents.swift), and MotionWake (the motion chip
// that wakes precise GPS when a recorded ski day gets moving again, MotionWake.swift).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NavVoicePlugin())
        bridge?.registerPluginInstance(WatchBridgePlugin())
        bridge?.registerPluginInstance(NavLivePlugin())
        bridge?.registerPluginInstance(MotionWakePlugin())
    }
}
