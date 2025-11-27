# Troubleshooting Guide

## Common Issues & Solutions

### Installation Issues

#### Issue: `npm install` fails
**Symptoms**: Installation stops with errors

**Solutions**:
1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```
2. Delete `node_modules` and `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
3. Try installing specific packages:
   ```bash
   npm install --legacy-peer-deps
   ```

#### Issue: Port 3000 already in use
**Symptoms**: "Address already in use" error

**Solutions**:
1. Use different port:
   ```bash
   npm run dev -- -p 3001
   ```
2. Kill process using port 3000:
   - **Windows**: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
   - **Mac/Linux**: `lsof -ti:3000 | xargs kill -9`

---

## Runtime Issues

### Globe & Visualization

#### Issue: Globe doesn't appear
**Symptoms**: Black/empty screen in Explore page

**Causes & Solutions**:
1. **WebGL not supported**:
   - Use a modern browser (Chrome 63+, Firefox 55+, Safari 11+)
   - Enable hardware acceleration in browser settings
   - Check `about:gpu` in browser (Chrome)

2. **Slow internet connection**:
   - Wait longer for GeoJSON to load (first visit is slower)
   - Check Network tab in DevTools
   - Ensure no content blocking (ad blockers)

3. **Data fetch failed**:
   - Open browser console (F12)
   - Check for CORS errors
   - Verify internet connection
   - Try clearing browser cache

#### Issue: Starfield animation choppy
**Symptoms**: Laggy animation on landing page

**Solutions**:
1. **Reduce star count** in `app/components/Starfield.js`:
   ```javascript
   const COUNT = 800; // reduce from 1200
   ```

2. **Hardware acceleration**:
   - Enable in browser settings
   - Update graphics drivers
   - Close other apps using GPU

#### Issue: Country hover not working
**Symptoms**: Countries don't highlight on hover

**Solutions**:
1. Move mouse slowly over globe
2. Wait for globe to fully load
3. Check console for JavaScript errors (F12)
4. Refresh page and try again

---

### Game Issues

#### Issue: Game doesn't start
**Symptoms**: "Loading Game..." persists or "No Questions" appears

**Causes & Solutions**:
1. **No questions in database**:
   - Log in to admin panel (`/admin/login`)
   - Add at least one question
   - Refresh game page

2. **API not responding**:
   - Check if dev server is running
   - Check Network tab in DevTools
   - Verify `/api/questions` returns data

3. **Settings not loading**:
   - Check `/api/settings` endpoint
   - Verify default settings are returned

#### Issue: Answer submission not working
**Symptoms**: Submit button doesn't respond or form freezes

**Solutions**:
1. Press **Enter** instead of clicking Submit
2. Clear browser cache and cookies
3. Try different browser
4. Check console for JavaScript errors

#### Issue: Score not calculating correctly
**Symptoms**: Wrong score displayed

**Solutions**:
1. Check answer normalization logic in `app/play/page.js`
2. Verify question answer spelling
3. Clear browser cache
4. Open DevTools and check console for errors

---

### Admin Panel Issues

#### Issue: Can't login
**Symptoms**: "Invalid credentials" error

**Solutions**:
1. **Default credentials**:
   - Username: `admin`
   - Password: `admin123`

2. **Create new account**:
   - Click "Create Admin Account" button
   - Set new username/password
   - Click "Create Admin Account" again

3. **Clear cookies**:
   - Open DevTools (F12)
   - Application → Cookies
   - Delete `admin_token` cookie
   - Refresh and try again

#### Issue: Redirected back to login
**Symptoms**: After login, redirected to `/admin/login`

**Causes & Solutions**:
1. **Session expired**:
   - Cookie may have expired
   - Clear cookies and login again

2. **Cookie not being saved**:
   - Check browser cookie settings
   - Disable private/incognito browsing
   - Try different browser

3. **Auth check failing**:
   - Check `/api/me` endpoint response
   - Look for errors in console (F12)

#### Issue: Can't add questions
**Symptoms**: Add Question button doesn't respond

**Solutions**:
1. Fill in both text and answer fields
2. Check for JavaScript errors (F12)
3. Verify `/api/questions` endpoint exists
4. Try refreshing admin page

#### Issue: Questions don't persist
**Symptoms**: Added questions disappear after page refresh

**Note**: Current implementation uses in-memory storage. To persist data:
1. Integrate a database (MongoDB, PostgreSQL, Firebase)
2. See `INTEGRATION_GUIDE.md` for setup

---

## Browser-Specific Issues

### Chrome
- **Issue**: Cache causing old data to load
  - **Solution**: Ctrl+Shift+Delete to clear cache

- **Issue**: WebGL disabled
  - **Solution**: `chrome://gpu` → Check WebGL status

### Firefox
- **Issue**: Performance issues
  - **Solution**: Update Firefox to latest version

- **Issue**: Globe rendering glitchy
  - **Solution**: Disable hardware acceleration in settings

### Safari
- **Issue**: CORS errors
  - **Solution**: Use different browser or disable tracking prevention

- **Issue**: Smooth scrolling causes animation stutter
  - **Solution**: Open DevTools and check console

### Edge
- **Issue**: Similar to Chrome
  - **Solution**: Same troubleshooting as Chrome

---

## Network Issues

#### Issue: "Failed to fetch countries"
**Symptoms**: Error in globe explorer

**Solutions**:
1. **No internet connection**:
   - Verify internet is working
   - Try in different network

2. **API blocked**:
   - Check corporate firewall
   - Try VPN
   - Disable content blockers

3. **API endpoint down**:
   - REST Countries API might be down
   - Check status page: https://restcountries.com
   - Try again in a few minutes

#### Issue: Slow page load
**Symptoms**: Takes 10+ seconds to load content

**Causes & Solutions**:
1. **Slow internet**: Expected on slow connections
2. **Large file downloads**: GeoJSON is ~3MB
3. **Server overload**: 
   - Try different time
   - Check status pages
4. **Browser cache clearing**:
   - Can temporarily improve speed

---

## Performance Issues

#### Issue: Page becoming unresponsive
**Symptoms**: Browser freezes or becomes very slow

**Solutions**:
1. **Close other tabs** to free up memory
2. **Reduce animations**:
   - Edit `Starfield.js` COUNT variable
3. **Lower graphics quality**:
   - Update GPU drivers
   - Disable hardware acceleration
4. **Restart browser**

#### Issue: High CPU usage
**Symptoms**: Fan running loud, battery draining

**Solutions**:
1. **Starfield too dense**: Reduce COUNT in Starfield.js
2. **Too many meteor showers**: Comment out some in Starfield.js
3. **Globe rendering expensive**:
   - Move to explore page only
   - Reduce update frequency
4. **Browser issue**:
   - Try different browser
   - Check for memory leaks in DevTools

---

## Console Errors

### Common Error Messages

#### `Uncaught ReferenceError: window is not defined`
**Cause**: Server-side code trying to access browser API
**Solution**: Wrap in `typeof window !== 'undefined'` check

#### `Failed to load https://unpkg.com/...`
**Cause**: CDN unreachable
**Solution**: Check internet, try again, or use different CDN

#### `CORS error`
**Cause**: Different origin API calls
**Solution**: Use proxy or backend endpoint

#### `Cannot read property 'map' of undefined`
**Cause**: Data not loaded before rendering
**Solution**: Add null checks, use optional chaining (`?.map()`)

---

## Development Debugging

### Using Browser DevTools

1. **Open DevTools**: F12 or right-click → Inspect
2. **Console tab**: Check for errors/warnings
3. **Network tab**: Monitor API calls
4. **Application tab**: Check cookies/localStorage
5. **Performance tab**: Profile slow operations

### Common Commands

```javascript
// Check if authentication cookie exists
console.log(document.cookie);

// Test API endpoint
fetch('/api/settings').then(r => r.json()).then(console.log);

// Check globe state
console.log(window);
```

### Logging in Components

```javascript
console.log('Component mounted', { countries, selectedCountry });
console.error('Failed to fetch', error);
```

---

## Getting Help

1. **Check Console**: F12 → Console tab
2. **Read Error Message**: Often contains solution
3. **Check Network Tab**: See which requests fail
4. **Review Logs**: Search for `ERROR` or `WARN`
5. **Clear Cache**: Ctrl+Shift+Delete
6. **Try Incognito**: Ctrl+Shift+N (Chrome)
7. **Different Browser**: Rule out browser-specific issue
8. **Restart Dev Server**: Stop and `npm run dev`

---

## Still Need Help?

1. **Check INTEGRATION_GUIDE.md** for full documentation
2. **Review QUICKSTART.md** for basic usage
3. **Check reference code** in `/reference` directory
4. **Search browser console** for exact error
5. **Google the error message** - usually has solutions

---

**Last Updated**: November 2025  
**Status**: Maintained
