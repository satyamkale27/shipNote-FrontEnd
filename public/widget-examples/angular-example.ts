// Angular Component Example
// changelog-widget.component.ts

import { Component, OnInit } from '@angular/core';

interface WidgetConfig {
  projectId: string;
  apiKey: string;
  primaryColor: string;
  position: 'left' | 'right';
  buttonText: string;
  title: string;
  fontFamily?: string;
  fontSize?: string;
  titleFontSize?: string;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  borderRadius?: string;
  width?: string;
  buttonFontSize?: string;
  customCSS?: string;
}

interface Changelog {
  version: string;
  date: string;
  description: string;
}

@Component({
  selector: 'app-changelog-widget',
  templateUrl: './changelog-widget.component.html',
  styleUrls: ['./changelog-widget.component.css']
})
export class ChangelogWidgetComponent implements OnInit {
  isOpen = false;
  changelogs: Changelog[] = [];
  
  config: WidgetConfig = {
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
      }
    `
  };

  ngOnInit(): void {
    this.fetchChangelogs();
  }

  toggleWidget(): void {
    this.isOpen = !this.isOpen;
  }

  getButtonStyle(): any {
    const pos = this.config.position === 'left'
      ? { left: '0', borderTopRightRadius: this.config.borderRadius, borderBottomRightRadius: this.config.borderRadius }
      : { right: '0', borderTopLeftRadius: this.config.borderRadius, borderBottomLeftRadius: this.config.borderRadius };
    
    return {
      position: 'fixed',
      top: '50%',
      transform: 'translateY(-50%)',
      backgroundColor: this.config.primaryColor,
      color: 'white',
      padding: '12px 18px',
      fontWeight: 'bold',
      cursor: 'pointer',
      zIndex: 1001,
      boxShadow: '2px 2px 8px rgba(0,0,0,0.3)',
      border: 'none',
      fontFamily: this.config.fontFamily,
      fontSize: this.config.buttonFontSize,
      ...pos
    };
  }

  getSidebarStyle(): any {
    const pos = this.config.position === 'left'
      ? { left: this.isOpen ? '0' : `-${this.config.width}` }
      : { right: this.isOpen ? '0' : `-${this.config.width}` };
    
    return {
      position: 'fixed',
      top: 0,
      width: this.config.width,
      height: '100vh',
      backgroundColor: this.config.backgroundColor,
      boxShadow: '3px 0 8px rgba(0,0,0,0.3)',
      padding: '20px',
      boxSizing: 'border-box',
      overflowY: 'auto',
      transition: 'left 0.3s ease, right 0.3s ease',
      zIndex: 1000,
      fontFamily: this.config.fontFamily,
      ...pos
    };
  }

  getEntryStyle(index: number): any {
    return {
      marginBottom: '20px',
      paddingBottom: '20px',
      borderBottom: index < this.changelogs.length - 1 
        ? `1px solid ${this.config.borderColor}` 
        : 'none'
    };
  }

  async fetchChangelogs(): Promise<void> {
    // Fetch from API
    // For now, using mock data
    this.changelogs = [
      {
        version: "Version 2.5.0",
        date: "February 2025",
        description: "Major UI overhaul with dark mode support."
      },
      {
        version: "Version 2.4.3",
        date: "January 2025",
        description: "Performance improvements: 40% faster page loads."
      }
    ];
  }
}

// changelog-widget.component.html
/*
<div>
  <!-- Toggle Button -->
  <button
    *ngIf="!isOpen"
    (click)="toggleWidget()"
    class="shipnote-widget-button"
    [ngStyle]="getButtonStyle()"
  >
    {{ config.buttonText }}
  </button>

  <!-- Sidebar -->
  <aside
    class="shipnote-widget-sidebar"
    [ngStyle]="getSidebarStyle()"
  >
    <!-- Close Button -->
    <button
      (click)="toggleWidget()"
      class="shipnote-widget-close"
      [ngStyle]="{
        display: 'inline-block',
        marginBottom: '20px',
        cursor: 'pointer',
        color: config.primaryColor,
        fontWeight: 'bold',
        fontSize: '20px',
        background: 'none',
        border: 'none',
        padding: 0,
        fontFamily: config.fontFamily
      }"
    >
      × Close
    </button>

    <!-- Title -->
    <h2 
      class="shipnote-widget-title"
      [ngStyle]="{
        marginTop: 0,
        marginBottom: '20px',
        color: config.textColor,
        fontSize: config.titleFontSize,
        fontWeight: 'bold',
        fontFamily: config.fontFamily
      }"
    >
      {{ config.title }}
    </h2>

    <!-- Changelog Entries -->
    <div class="shipnote-widget-entries">
      <div
        *ngFor="let changelog of changelogs; let i = index"
        class="shipnote-widget-entry"
        [ngStyle]="getEntryStyle(i)"
      >
        <strong 
          class="shipnote-widget-version"
          [ngStyle]="{
            display: 'block',
            fontSize: '16px',
            color: config.textColor,
            marginBottom: '4px',
            fontFamily: config.fontFamily
          }"
        >
          {{ changelog.version }}
        </strong>
        <small 
          class="shipnote-widget-date"
          [ngStyle]="{
            color: '#666',
            fontSize: '12px',
            display: 'block',
            marginBottom: '8px',
            fontFamily: config.fontFamily
          }"
        >
          {{ changelog.date }}
        </small>
        <p 
          class="shipnote-widget-description"
          [ngStyle]="{
            margin: 0,
            fontSize: config.fontSize,
            color: '#444',
            lineHeight: '1.5',
            fontFamily: config.fontFamily
          }"
        >
          {{ changelog.description }}
        </p>
      </div>
    </div>

    <!-- Powered by ShipNote -->
    <div 
      class="shipnote-widget-footer"
      [ngStyle]="{
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: '1px solid ' + config.borderColor,
        textAlign: 'center'
      }"
    >
      <a
        href="https://shipnote.com"
        target="_blank"
        rel="noopener noreferrer"
        [ngStyle]="{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          fontSize: '12px',
          color: '#666',
          textDecoration: 'none',
          fontFamily: config.fontFamily
        }"
      >
        <span>Powered by</span>
        <img
          src="/placeholder-logo.svg"
          alt="ShipNote"
          width="80"
          height="18"
          style="opacity: 0.7"
        />
      </a>
    </div>
  </aside>

  <!-- Custom CSS -->
  <style *ngIf="config.customCSS">
    {{ config.customCSS }}
  </style>
</div>
*/

