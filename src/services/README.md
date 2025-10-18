# Balance System Architecture

## Overview

The balance system provides a unified way to fetch, store, and manage marketplace balances across different trading platforms.

## Components

### 1. Types (`/types/balance.ts`)
- **BalanceData**: Core balance data structure
- **BalanceFetchResult**: Result from fetching operations
- **MarketplaceCredentials**: Authentication data for marketplaces
- **BalanceSyncOptions**: Configuration for sync operations

### 2. Storage Service (`/storage/balanceStorage.ts`)
- Uses Plasmo Storage for persistence
- Handles balance data serialization/deserialization
- Provides utilities for data freshness checks
- Manages sync status tracking

### 3. Marketplace Services (`/marketplaces/`)
- **BaseMarketplaceService**: Abstract base class with common functionality
- **SteamService**: Steam marketplace integration
- **CSFloatService**: CSFloat marketplace integration
- **Buff163Service**: Buff163 marketplace integration
- **CSMoneyService**: CSMoney marketplace integrations (market + trade)

### 4. Balance Manager (`/BalanceManager.ts`)
- Main orchestrator for all balance operations
- Handles concurrent sync operations
- Manages marketplace credentials
- Provides high-level API for UI components

### 5. React Hook (`/hooks/useBalances.ts`)
- React hook for consuming balance data
- Handles loading states and real-time updates
- Provides formatted data for UI consumption

## Usage

### Basic Balance Fetching
```typescript
import { balanceManager } from "~src/services"

// Sync all enabled marketplaces
const result = await balanceManager.syncBalances()

// Get current balances
const balances = await balanceManager.getBalances()

// Force refresh specific marketplace
await balanceManager.refreshMarketplaceBalance('steam')
```

### React Component Usage
```typescript
import { useBalances } from "~src/hooks/useBalances"

function MyComponent() {
  const { balances, isLoading, refreshBalances } = useBalances()
  
  return (
    <div>
      {balances.map(balance => (
        <div key={balance.marketplaceId}>
          {balance.site}: {balance.amount} {balance.currency}
        </div>
      ))}
      <button onClick={refreshBalances} disabled={isLoading}>
        Refresh
      </button>
    </div>
  )
}
```

## Configuration

### API Keys
API keys are stored in localStorage using the `getApiKeys()` function from config/defaults.ts.

### Marketplace Settings
Each marketplace can be individually enabled/disabled for syncing and visualization.

## Error Handling

- All services implement proper error handling and timeout management
- Failed fetches are stored with error status for debugging
- Sync operations continue even if individual marketplaces fail

## Security Considerations

- API keys are stored locally only
- Session cookies require secure handling
- All external requests include appropriate timeouts
- Credentials validation is performed before usage
