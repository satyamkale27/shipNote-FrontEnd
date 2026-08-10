// React Component Example
// Install: npm install @shipnote/changelog-widget

import { ChangelogWidget } from '@shipnote/changelog-widget'

function App() {
  const widgetConfig = {
    // Required Settings
    projectName: 'YOUR_PROJECT_NAME',
    apiKey: 'YOUR_PUBLIC_API_KEY',
    primaryColor: '#007bff',
    position: 'right',
    buttonText: 'Updates',
    title: 'Changelog',
    
    // Optional - Custom Styling
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '14px',
    titleFontSize: '22px',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    borderColor: '#e5e7eb',
    borderRadius: '12px',
    width: '400px',
    buttonFontSize: '14px',
    
    // Advanced - Custom CSS
    customCSS: `
      .shipnote-widget-button:hover {
        transform: translateY(-50%) scale(1.05);
      }
      .shipnote-widget-entry:hover {
        background-color: #f9fafb;
        padding: 10px;
        margin: -10px;
        border-radius: 8px;
      }
    `
  }

  return (
    <div>
      <h1>My App</h1>
      <ChangelogWidget config={widgetConfig} />
    </div>
  )
}

export default App

