# Performance

**Bundle (iOS, prod):** 1.7 MB

```bash
npx react-native bundle --platform ios --dev false --entry-file index.js --bundle-output /tmp/tripare.bundle --assets-dest /tmp/tripare-assets
ls -lh /tmp/tripare.bundle
```

**List:** SectionList + memo + thumbs only  
**Images:** thumb in list, medium on detail, large in gallery  

Screenshot: `docs/screenshots/perfMonitor.png`
