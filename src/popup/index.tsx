import { useState, useEffect } from "react";
import { Storage } from "@plasmohq/storage";
import type { ServerConfig } from "~src/types/interceptor";
import { getServerConfig, setServerConfig, DEFAULT_SERVER_CONFIG } from "~src/config/server";
import "~src/style.css";

function IndexPopup() {
  const [config, setConfig] = useState<ServerConfig>(DEFAULT_SERVER_CONFIG);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    const serverConfig = await getServerConfig();
    setConfig(serverConfig);
  };

  const handleSave = async () => {
    await setServerConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ 
      minWidth: '400px', 
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <h2 style={{ marginTop: 0 }}>Request Interceptor</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
          Server Endpoint
        </label>
        <input
          type="text"
          value={config.endpoint}
          onChange={(e) => setConfig({ ...config, endpoint: e.target.value })}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px'
          }}
          placeholder="http://localhost:3000/api/intercepted-requests"
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
            style={{ marginRight: '8px' }}
          />
          <span>Enable interception</span>
        </label>
      </div>

      <button
        onClick={handleSave}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: config.enabled ? '#4CAF50' : '#9E9E9E',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 500
        }}
      >
        {saved ? '✓ Saved!' : 'Save Configuration'}
      </button>

      <div style={{ 
        marginTop: '20px', 
        padding: '12px', 
        backgroundColor: '#f5f5f5',
        borderRadius: '4px',
        fontSize: '12px'
      }}>
        <strong>Monitored Sites:</strong>
        <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
          <li>csfloat.com</li>
          <li>cs.money</li>
          <li>buff.163.com</li>
        </ul>
      </div>
    </div>
  );
}

export default IndexPopup;

