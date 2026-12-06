const { withAppBuildGradle } = require('expo/config-plugins')

// O ninja do CMake 3.22.1, padrão do Android Gradle Plugin, não aceita caminhos
// com mais de 260 caracteres no Windows, e os arquivos gerados pelo codegen do
// react-native-safe-area-context passam disso. O ninja do CMake 3.31 aceita,
// desde que os caminhos longos estejam ativos no Windows.
const cmakeVersion = '3.31.6'
const marker = '// with-windows-long-path-cmake'

const cmakeBlock = `    ${marker}
    externalNativeBuild {
        cmake {
            version "${cmakeVersion}"
        }
    }
`

module.exports = function withWindowsLongPathCmake(config) {
  if (process.platform !== 'win32') {
    return config
  }

  return withAppBuildGradle(config, (modConfig) => {
    const { contents } = modConfig.modResults
    if (contents.includes(marker)) {
      return modConfig
    }

    const androidBlock = /^android \{\r?\n/m
    if (!androidBlock.test(contents)) {
      throw new Error(
        'with-windows-long-path-cmake: bloco "android {" não encontrado em app/build.gradle',
      )
    }

    modConfig.modResults.contents = contents.replace(androidBlock, (match) => match + cmakeBlock)
    return modConfig
  })
}
