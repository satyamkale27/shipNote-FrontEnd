<template>
  <div id="app">
    <h1>My App</h1>
    
    <!-- Toggle Button -->
    <button
      v-if="!isOpen"
      @click="toggleWidget"
      class="shipnote-widget-button"
      :style="buttonStyle"
    >
      {{ config.buttonText }}
    </button>

    <!-- Sidebar -->
    <aside
      class="shipnote-widget-sidebar"
      :style="sidebarStyle"
    >
      <!-- Close Button -->
      <button
        @click="toggleWidget"
        class="shipnote-widget-close"
        :style="closeButtonStyle"
      >
        × Close
      </button>

      <!-- Title -->
      <h2 class="shipnote-widget-title" :style="titleStyle">
        {{ config.title }}
      </h2>

      <!-- Changelog Entries -->
      <div class="shipnote-widget-entries">
        <div
          v-for="(changelog, index) in changelogs"
          :key="index"
          class="shipnote-widget-entry"
          :style="getEntryStyle(index)"
        >
          <strong class="shipnote-widget-version" :style="versionStyle">
            {{ changelog.version }}
          </strong>
          <small class="shipnote-widget-date" :style="dateStyle">
            {{ changelog.date }}
          </small>
          <p class="shipnote-widget-description" :style="descriptionStyle">
            {{ changelog.description }}
          </p>
        </div>
      </div>

      <!-- Powered by ShipNote -->
      <div class="shipnote-widget-footer" :style="footerStyle">
        <a
          href="https://shipnote.com"
          target="_blank"
          rel="noopener noreferrer"
          :style="footerLinkStyle"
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
    <component :is="'style'" v-if="config.customCSS">
      {{ config.customCSS }}
    </component>
  </div>
</template>

<script>
export default {
  name: 'ChangelogWidget',
  data() {
    return {
      isOpen: false,
      changelogs: [],
      config: {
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
      }
    }
  },
  computed: {
    buttonStyle() {
      const pos = this.config.position === 'left'
        ? { left: '0', borderTopRightRadius: this.config.borderRadius, borderBottomRightRadius: this.config.borderRadius }
        : { right: '0', borderTopLeftRadius: this.config.borderRadius, borderBottomLeftRadius: this.config.borderRadius }
      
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
      }
    },
    sidebarStyle() {
      const pos = this.config.position === 'left'
        ? { left: this.isOpen ? '0' : `-${this.config.width}` }
        : { right: this.isOpen ? '0' : `-${this.config.width}` }
      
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
      }
    },
    closeButtonStyle() {
      return {
        display: 'inline-block',
        marginBottom: '20px',
        cursor: 'pointer',
        color: this.config.primaryColor,
        fontWeight: 'bold',
        fontSize: '20px',
        background: 'none',
        border: 'none',
        padding: 0,
        fontFamily: this.config.fontFamily
      }
    },
    titleStyle() {
      return {
        marginTop: 0,
        marginBottom: '20px',
        color: this.config.textColor,
        fontSize: this.config.titleFontSize,
        fontWeight: 'bold',
        fontFamily: this.config.fontFamily
      }
    },
    versionStyle() {
      return {
        display: 'block',
        fontSize: '16px',
        color: this.config.textColor,
        marginBottom: '4px',
        fontFamily: this.config.fontFamily
      }
    },
    dateStyle() {
      return {
        color: '#666',
        fontSize: '12px',
        display: 'block',
        marginBottom: '8px',
        fontFamily: this.config.fontFamily
      }
    },
    descriptionStyle() {
      return {
        margin: 0,
        fontSize: this.config.fontSize,
        color: '#444',
        lineHeight: '1.5',
        fontFamily: this.config.fontFamily
      }
    },
    footerStyle() {
      return {
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: `1px solid ${this.config.borderColor}`,
        textAlign: 'center'
      }
    },
    footerLinkStyle() {
      return {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontSize: '12px',
        color: '#666',
        textDecoration: 'none',
        transition: 'color 0.2s',
        fontFamily: this.config.fontFamily
      }
    }
  },
  methods: {
    toggleWidget() {
      this.isOpen = !this.isOpen
    },
    getEntryStyle(index) {
      return {
        marginBottom: '20px',
        paddingBottom: '20px',
        borderBottom: index < this.changelogs.length - 1 
          ? `1px solid ${this.config.borderColor}` 
          : 'none'
      }
    },
    async fetchChangelogs() {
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
      ]
    }
  },
  mounted() {
    this.fetchChangelogs()
  }
}
</script>

<style scoped>
/* Add any additional scoped styles here */
</style>

