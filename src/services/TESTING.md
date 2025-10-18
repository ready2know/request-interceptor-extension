# Balance System Testing Guide

## 🧪 Mock Testing System

### Quick Testing

#### 1. **UI Testing Button** (Development Mode Only)
- Click the 🧪 button in the Balance Block header
- Loads mixed scenario data instantly
- Only visible in development builds

#### 2. **Console Commands**
Open browser dev tools and use these commands:

```javascript
// Show all available commands
devTools.help()

// Quick test scenarios
devTools.mock.success()        // ✅ All balances successful
devTools.mock.errors()         // ❌ All balances in error state  
devTools.mock.partial()        // ⚠️ Some marketplaces missing data
devTools.mock.mixed()          // 🔀 Mix of success/error/missing
devTools.mock.zeroPending()    // 0️⃣ Zero balance with pending amounts
devTools.mock.clear()          // 🗑️ Clear all data

// Real-time testing
devTools.mock.startUpdates()   // Start auto-updating balances
devTools.mock.stopUpdates()    // Stop auto-updates

// Data inspection
devTools.inspect.balances()    // Show current balances in table
devTools.inspect.status()      // Show sync status
devTools.inspect.storage()     // Show raw storage data
```

### Test Scenarios

#### 📊 **Success Scenario**
```javascript
devTools.mock.success()
```
- All marketplaces show valid balances
- Steam, CSFloat, Buff163 include pending amounts
- CSMoney marketplaces show only main balance

**Expected Result:**
```
Steam Market     125.50 USD
⏳ Pending       45.20 USD

CSFloat          89.25 USD  
⏳ Pending       23.80 USD

Buff163          560.80 CNY
⏳ Pending       150.00 CNY

CSMoney Market   45.75 USD
CSMoney Trade    67.30 USD
```

#### ❌ **Error Scenario**
```javascript
devTools.mock.errors()
```
- All marketplaces show error states
- Different error messages for each
- No pending balances displayed

**Expected Result:**
```
Steam Market     Error  (Invalid session cookie)
CSFloat          Error  (API key expired)
Buff163          Error  (Connection timeout)
CSMoney Market   -
CSMoney Trade    -
```

#### ⚠️ **Partial Data Scenario**
```javascript
devTools.mock.partial()
```
- Some marketplaces have data
- Others show `-` (no data available)
- Mixed pending amounts

**Expected Result:**
```
Steam Market     125.50 USD
⏳ Pending       45.20 USD

CSFloat          -
Buff163          560.80 CNY
⏳ Pending       150.00 CNY

CSMoney Market   -
CSMoney Trade    -
```

#### 🔀 **Mixed Scenario** (Recommended for Testing)
```javascript
devTools.mock.mixed()
```
- Steam: Success with pending
- CSFloat: Error state
- Buff163: Success with pending  
- CSMoney: No data (shows `-`)

**Expected Result:**
```
Steam Market     125.50 USD
⏳ Pending       45.20 USD

CSFloat          Error  (API rate limit exceeded)
Buff163          560.80 CNY
⏳ Pending       150.00 CNY

CSMoney Market   -
CSMoney Trade    -
```

#### 0️⃣ **Zero Balance with Pending**
```javascript
devTools.mock.zeroPending()
```
- All main balances are $0.00
- But pending amounts are shown
- Tests edge case handling

**Expected Result:**
```
Steam Market     0.00 USD
⏳ Pending       123.45 USD

CSFloat          0.00 USD  
⏳ Pending       67.89 USD

Buff163          0.00 CNY
⏳ Pending       234.56 CNY
```

### Advanced Testing

#### 🔄 **Real-time Updates**
```javascript
// Start automatic updates every 3 seconds
devTools.mock.startUpdates(3000)

// Stop updates
devTools.mock.stopUpdates()
```

#### 💪 **Stress Testing**
```javascript
// Run comprehensive test suite
devTools.test.allScenarios()

// Rapid update stress test
devTools.test.stressTest()
```

#### 🔍 **Data Inspection**
```javascript
// View current balances in table format
devTools.inspect.balances()

// Check sync status
devTools.inspect.status()

// View raw storage data
devTools.inspect.storage()
```

### Visual Testing Checklist

When testing, verify these visual elements:

#### ✅ **Success State**
- [ ] Green/white text for amounts
- [ ] Orange pending lines with ⏳ icon
- [ ] Marketplace icons display correctly
- [ ] Hover effects work on both main and pending lines
- [ ] Total calculation excludes pending amounts

#### ❌ **Error State**  
- [ ] Red "Error" text
- [ ] Tooltip shows error message on hover
- [ ] No pending lines shown for errors
- [ ] Error balances excluded from total

#### ⚠️ **Missing Data State**
- [ ] Gray `-` symbol  
- [ ] Reduced opacity (70%)
- [ ] "No balance data available" tooltip
- [ ] Missing data excluded from total

#### 🎨 **Pending Balance Lines**
- [ ] Orange color theme (#FFB366)
- [ ] ⏳ hourglass icon instead of marketplace logo
- [ ] "Pending" label text
- [ ] Smaller font size than main balance
- [ ] Orange hover glow effect
- [ ] Only shown for Steam, CSFloat, and Buff163

### Browser Testing

1. **Chrome Extension Context:**
   ```javascript
   // In extension popup/newtab console
   devTools.help()
   ```

2. **Background Script Context:**
   ```javascript
   // In background script console  
   mockBalanceService.populateSuccessData()
   ```

### Automated Testing

The mock system includes automatic data population on extension install for immediate testing without manual setup.

### Reset Testing Environment

```javascript
// Clear all data and start fresh
devTools.mock.clear()

// Then load your preferred test scenario
devTools.mock.mixed()
```
