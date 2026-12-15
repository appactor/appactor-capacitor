require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'AppactorCapacitor'
  s.version = package['version']
  s.summary = package['description']
  s.license = package['license']
  s.homepage = package['homepage']
  s.author = package['author']
  s.source = { :git => 'https://github.com/appactor/appactor-capacitor.git', :tag => s.version.to_s }
  s.source_files = 'ios/Sources/**/*.{swift,h,m}'
  s.resource_bundles = {
    'AppactorCapacitor_privacy' => ['ios/Sources/AppactorCapacitor/PrivacyInfo.xcprivacy']
  }
  s.ios.deployment_target = '16.0'
  s.dependency 'Capacitor'
  s.dependency 'AppActorPlugin', '0.3.10'
  s.swift_version = '5.9'
end
