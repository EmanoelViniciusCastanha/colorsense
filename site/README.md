# Página de download do ColorSense

Página estática que explica o aplicativo e oferece o APK para download, feita para a Vercel.

O APK não fica no repositório. Antes de publicar, gere o pacote e copie para esta pasta:

```powershell
cd android; ./gradlew assembleRelease; cd ..
Copy-Item android/app/build/outputs/apk/release/app-release.apk site/ColorSense.apk
```

Depois, publique a pasta `site` como projeto estático:

```powershell
npx vercel deploy site --prod
```
