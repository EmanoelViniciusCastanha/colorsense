const fs = require('fs')
const path = require('path')
const { withDangerousMod } = require('expo/config-plugins')

const releaseManifest = `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  xmlns:tools="http://schemas.android.com/tools">
  <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
</manifest>
`

module.exports = function withReleaseWithoutInternet(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const directory = path.join(modConfig.modRequest.platformProjectRoot, 'app/src/release')
      fs.mkdirSync(directory, { recursive: true })
      fs.writeFileSync(path.join(directory, 'AndroidManifest.xml'), releaseManifest)
      return modConfig
    },
  ])
}
