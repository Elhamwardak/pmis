# Real-time Car Data Setup Guide

This guide explains how to set up and use the real-time car data functionality in the Parking MIS system.

## Prerequisites

### 1. Backend Setup (Laravel)

#### Install Laravel Echo Server
```bash
# Install globally
npm install -g laravel-echo-server

# Or install in your Laravel project
composer require pusher/pusher-php-server
npm install laravel-echo
```

#### Configure Broadcasting
1. Update `config/broadcasting.php`:
```php
'defaults' => [
    'driver' => 'pusher',
],

'connections' => [
    'pusher' => [
        'driver' => 'pusher',
        'key' => env('PUSHER_APP_KEY'),
        'secret' => env('PUSHER_APP_SECRET'),
        'app_id' => env('PUSHER_APP_ID'),
        'options' => [
            'cluster' => env('PUSHER_APP_CLUSTER'),
            'encrypted' => true,
        ],
    ],

    'socket.io' => [
        'driver' => 'socket.io',
        'host' => env('SOCKETIO_HOST', 'localhost'),
        'port' => env('SOCKETIO_PORT', 6001),
        'namespace' => env('SOCKETIO_NAMESPACE', 'App\\Events'),
    ],
],
```

2. Update `.env`:
```env
BROADCAST_DRIVER=socket.io
SOCKETIO_HOST=localhost
SOCKETIO_PORT=6001
```

#### Create Broadcasting Events
Create events in `app/Events/`:

```php
// app/Events/CarDetailsUpdated.php
<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CarDetailsUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $carData;

    public function __construct($carData)
    {
        $this->carData = $carData;
    }

    public function broadcastOn()
    {
        return new Channel('car-details');
    }

    public function broadcastAs()
    {
        return 'car-details-updated';
    }

    public function broadcastWith()
    {
        return [
            'action' => $this->carData['action'],
            'car' => $this->carData['car'],
            'timestamp' => now()->toISOString()
        ];
    }
}
```

#### Broadcast Events in Controllers
In your parking controllers, broadcast events when cars are created/updated:

```php
// In your parking controller
use App\Events\CarDetailsUpdated;

public function saveCarEntry(Request $request)
{
    // ... existing logic ...
    
    // Broadcast the event
    broadcast(new CarDetailsUpdated([
        'action' => 'created',
        'car' => $car
    ]))->toOthers();
    
    return response()->json(['success' => true, 'data' => $car]);
}
```

### 2. Frontend Setup (React)

#### Install Dependencies
```bash
npm install laravel-echo socket.io-client
```

#### Configuration
The real-time service is already configured in `src/services/realTimeService.js`.

#### Usage in Components
The real-time functionality is already integrated into the Reports Management component.

## Running the System

### 1. Start Laravel Echo Server
```bash
# Start the echo server
laravel-echo-server start

# Or with custom config
laravel-echo-server start --config=laravel-echo-server.json
```

### 2. Start Your Laravel Backend
```bash
php artisan serve
```

### 3. Start Your React Frontend
```bash
npm run dev
```

## Features Implemented

### 1. Real-time Connection Status
- Visual indicators showing connection status
- Automatic reconnection with exponential backoff
- Connection status badges

### 2. Live Car Data Updates
- Real-time car entry notifications
- Live updates to car statistics
- Visual indicators for new entries

### 3. Notifications System
- Toast notifications for car events
- Different notification types (success, info, warning)
- Auto-dismissing notifications

### 4. Visual Indicators
- Pulsing dots for live data
- Highlighted new entries
- Connection status indicators

## Testing the Real-time Functionality

### 1. Using the Demo Component
Import and use the `RealTimeDemo` component to test:

```jsx
import RealTimeDemo from './components/demo/RealTimeDemo';

// In your component
<RealTimeDemo />
```

### 2. Manual Testing
1. Open the Reports Management page
2. Navigate to the "Daily Reports" tab
3. Look for the real-time status indicators
4. Check browser console for connection logs

### 3. Simulating Events
Use the demo component's "Simulate Car Entry" button to test the functionality.

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Check if Laravel Echo Server is running
   - Verify the host and port configuration
   - Check browser console for errors

2. **Events Not Broadcasting**
   - Ensure events implement `ShouldBroadcast`
   - Check if broadcasting is enabled in `.env`
   - Verify event channels are correct

3. **Frontend Not Receiving Updates**
   - Check if the real-time service is initialized
   - Verify channel subscriptions
   - Check browser console for errors

### Debug Commands

```bash
# Check if echo server is running
ps aux | grep laravel-echo-server

# Check echo server logs
tail -f laravel-echo-server.log

# Test WebSocket connection
wscat -c ws://localhost:6001
```

## Configuration Options

### Echo Server Configuration
Create `laravel-echo-server.json`:

```json
{
  "authHost": "http://localhost:8000",
  "authEndpoint": "/broadcasting/auth",
  "clients": [
    {
      "appId": "your-app-id",
      "key": "your-app-key"
    }
  ],
  "database": "redis",
  "databaseConfig": {
    "redis": {
      "host": "127.0.0.1",
      "port": "6379"
    }
  },
  "devMode": true,
  "host": "localhost",
  "port": "6001",
  "protocol": "http",
  "socketio": {},
  "sslCertPath": "",
  "sslKeyPath": "",
  "sslCertChainPath": "",
  "sslPassphrase": "",
  "subscribers": {
    "http": true,
    "redis": true
  }
}
```

### Frontend Configuration
Update `src/services/realTimeService.js` for custom configurations:

```javascript
// Custom host configuration
this.echo = new Echo({
  broadcaster: 'socket.io',
  host: 'http://your-custom-host:6001',
  transports: ['websocket', 'polling'],
  // ... other options
});
```

## Security Considerations

1. **Authentication**: Ensure proper authentication for WebSocket connections
2. **Authorization**: Implement proper channel authorization
3. **Rate Limiting**: Consider implementing rate limiting for events
4. **SSL**: Use SSL in production environments

## Performance Tips

1. **Connection Pooling**: Reuse connections when possible
2. **Event Filtering**: Only broadcast necessary events
3. **Client-side Caching**: Cache data to reduce server load
4. **Monitoring**: Monitor WebSocket connections and performance

## Support

For issues or questions:
1. Check the browser console for errors
2. Review Laravel Echo Server logs
3. Verify all dependencies are installed
4. Ensure proper configuration in both frontend and backend 