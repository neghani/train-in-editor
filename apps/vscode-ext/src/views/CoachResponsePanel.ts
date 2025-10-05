/**
 * AI Coach Response Panel
 * Displays AI coach responses in a dedicated webview panel with formatted markdown
 */

import * as vscode from 'vscode';

export class CoachResponsePanel {
  private static currentPanel: CoachResponsePanel | undefined;
  private readonly panel: vscode.WebviewPanel;
  private disposables: vscode.Disposable[] = [];

  private constructor(panel: vscode.WebviewPanel) {
    this.panel = panel;
    this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
  }

  public static show(
    explanation: string,
    question: string,
    patches?: Array<{ path: string; patch: string }>,
    citations?: Array<{ title: string; url: string }>
  ) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    // If we already have a panel, show it
    if (CoachResponsePanel.currentPanel) {
      CoachResponsePanel.currentPanel.panel.reveal(column);
      CoachResponsePanel.currentPanel.update(explanation, question, patches, citations);
      return;
    }

    // Create a new panel
    const panel = vscode.window.createWebviewPanel(
      'aiCoachResponse',
      '🤖 AI Coach Response',
      column || vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        enableFindWidget: true,
      }
    );

    CoachResponsePanel.currentPanel = new CoachResponsePanel(panel);
    CoachResponsePanel.currentPanel.update(explanation, question, patches, citations);
  }

  private update(
    explanation: string,
    question: string,
    patches?: Array<{ path: string; patch: string }>,
    citations?: Array<{ title: string; url: string }>
  ) {
    this.panel.title = '🤖 AI Coach Response';
    this.panel.webview.html = this.getHtmlContent(explanation, question, patches, citations);
  }

  private getHtmlContent(
    explanation: string,
    question: string,
    patches?: Array<{ path: string; patch: string }>,
    citations?: Array<{ title: string; url: string }>
  ): string {
    // Convert markdown-style code blocks to HTML
    const formattedExplanation = this.formatMarkdown(explanation);
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Coach Response</title>
  <style>
    body {
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background-color: var(--vscode-editor-background);
      padding: 20px;
      line-height: 1.6;
      max-width: 900px;
      margin: 0 auto;
    }
    
    .question-section {
      background-color: var(--vscode-editor-selectionBackground);
      border-left: 4px solid var(--vscode-activityBarBadge-background);
      padding: 15px;
      margin-bottom: 25px;
      border-radius: 4px;
    }
    
    .question-label {
      font-weight: 600;
      color: var(--vscode-activityBarBadge-background);
      margin-bottom: 8px;
      font-size: 0.9em;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .question-text {
      font-size: 1.1em;
      color: var(--vscode-foreground);
    }
    
    .explanation-section {
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 1.3em;
      font-weight: 600;
      margin-bottom: 15px;
      color: var(--vscode-textLink-foreground);
      border-bottom: 2px solid var(--vscode-textLink-foreground);
      padding-bottom: 8px;
    }
    
    pre {
      background-color: var(--vscode-textBlockQuote-background);
      border: 1px solid var(--vscode-textBlockQuote-border);
      border-radius: 4px;
      padding: 15px;
      overflow-x: auto;
      margin: 15px 0;
    }
    
    code {
      font-family: var(--vscode-editor-font-family);
      font-size: 0.95em;
      color: var(--vscode-textPreformat-foreground);
    }
    
    .inline-code {
      background-color: var(--vscode-textBlockQuote-background);
      padding: 2px 6px;
      border-radius: 3px;
      font-family: var(--vscode-editor-font-family);
      font-size: 0.9em;
    }
    
    .patches-section {
      background-color: var(--vscode-diffEditor-insertedTextBackground);
      border-left: 4px solid var(--vscode-gitDecoration-addedResourceForeground);
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    
    .patch-item {
      margin-bottom: 15px;
    }
    
    .patch-path {
      font-weight: 600;
      color: var(--vscode-gitDecoration-addedResourceForeground);
      margin-bottom: 8px;
    }
    
    .citations-section {
      background-color: var(--vscode-textBlockQuote-background);
      border-left: 4px solid var(--vscode-textLink-foreground);
      padding: 15px;
      margin-top: 25px;
      border-radius: 4px;
    }
    
    .citation-item {
      margin: 10px 0;
      padding: 10px;
      background-color: var(--vscode-editor-background);
      border-radius: 4px;
    }
    
    .citation-link {
      color: var(--vscode-textLink-foreground);
      text-decoration: none;
      font-weight: 500;
    }
    
    .citation-link:hover {
      text-decoration: underline;
      color: var(--vscode-textLink-activeForeground);
    }
    
    .citation-url {
      font-size: 0.85em;
      color: var(--vscode-descriptionForeground);
      margin-top: 4px;
      word-break: break-all;
    }
    
    h1, h2, h3, h4 {
      color: var(--vscode-textLink-foreground);
      margin-top: 20px;
      margin-bottom: 10px;
    }
    
    p {
      margin: 12px 0;
    }
    
    ul, ol {
      margin: 12px 0;
      padding-left: 25px;
    }
    
    li {
      margin: 8px 0;
    }
    
    strong {
      color: var(--vscode-textLink-foreground);
      font-weight: 600;
    }
    
    .copy-button {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 6px 12px;
      border-radius: 3px;
      cursor: pointer;
      font-size: 0.85em;
      margin-top: 8px;
    }
    
    .copy-button:hover {
      background-color: var(--vscode-button-hoverBackground);
    }
  </style>
</head>
<body>
  <div class="question-section">
    <div class="question-label">Your Question</div>
    <div class="question-text">${this.escapeHtml(question)}</div>
  </div>
  
  <div class="explanation-section">
    <div class="section-title">💡 AI Coach Response</div>
    <div class="explanation-content">
      ${formattedExplanation}
    </div>
  </div>
  
  ${patches && patches.length > 0 ? `
    <div class="patches-section">
      <div class="section-title">📝 Suggested Code Changes</div>
      ${patches.map(patch => `
        <div class="patch-item">
          <div class="patch-path">📄 ${this.escapeHtml(patch.path)}</div>
          <pre><code>${this.escapeHtml(patch.patch)}</code></pre>
          <button class="copy-button" onclick="copyToClipboard('${this.escapeForJs(patch.patch)}')">
            Copy Patch
          </button>
        </div>
      `).join('')}
    </div>
  ` : ''}
  
  ${citations && citations.length > 0 ? `
    <div class="citations-section">
      <div class="section-title">📚 References & Further Reading</div>
      ${citations.map(citation => `
        <div class="citation-item">
          <a href="${this.escapeHtml(citation.url)}" class="citation-link" target="_blank">
            ${this.escapeHtml(citation.title)}
          </a>
          <div class="citation-url">${this.escapeHtml(citation.url)}</div>
        </div>
      `).join('')}
    </div>
  ` : ''}
  
  <script>
    function copyToClipboard(text) {
      navigator.clipboard.writeText(text).then(() => {
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      });
    }
  </script>
</body>
</html>`;
  }

  private formatMarkdown(text: string): string {
    // Basic markdown to HTML conversion
    let html = this.escapeHtml(text);
    
    // Code blocks
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre><code>${code.trim()}</code></pre>`;
    });
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<span class="inline-code">$1</span>');
    
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Headers
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    
    // Line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';
    
    // Lists
    html = html.replace(/<p>(\* .+?)<\/p>/g, (match, content) => {
      const items = content.split('\n').filter((line: string) => line.startsWith('* '));
      return '<ul>' + items.map((item: string) => '<li>' + item.substring(2) + '</li>').join('') + '</ul>';
    });
    
    return html;
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  private escapeForJs(text: string): string {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  }

  public dispose() {
    CoachResponsePanel.currentPanel = undefined;
    this.panel.dispose();
    while (this.disposables.length) {
      const disposable = this.disposables.pop();
      if (disposable) {
        disposable.dispose();
      }
    }
  }
}

