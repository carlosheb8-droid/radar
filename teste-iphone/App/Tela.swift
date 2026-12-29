// Uma tela cheia com o motor do Safari, como um site na tela de inicio. O endereco vem no primeiro argumento.
import UIKit
import WebKit
@main class Tela: UIResponder, UIApplicationDelegate {
  var window: UIWindow?
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    let w = UIWindow(frame: UIScreen.main.bounds), vc = UIViewController(), v = WKWebView(frame: UIScreen.main.bounds)
    v.scrollView.contentInsetAdjustmentBehavior = .never; v.allowsBackForwardNavigationGestures = true; vc.view = v; w.rootViewController = vc; w.makeKeyAndVisible(); window = w
    let u = CommandLine.arguments.first { $0.hasPrefix("http") } ?? "about:blank"
    v.load(URLRequest(url: URL(string: u)!, cachePolicy: .reloadIgnoringLocalCacheData)); return true
  }
}
