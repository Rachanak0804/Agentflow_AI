const axios = require('axios');
const env = require('../config/env');

class AIService {
  async generateWorkflowFromPrompt(prompt) {
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      throw new Error('Prompt is required to generate a workflow');
    }

    const cleanPrompt = prompt.trim();

    // 1. Try OpenRouter if API key is provided
    if (env.OPENROUTER_API_KEY) {
      try {
        const result = await this.generateViaOpenRouter(cleanPrompt);
        if (result && result.nodes && result.nodes.length > 0) {
          return { ...result, source: 'openrouter' };
        }
      } catch (err) {
        console.warn('[AI Generation] OpenRouter call failed, falling back to Gemini/Deterministic:', err.message);
      }
    }

    // 2. Try Google Gemini if API key is provided
    if (env.GEMINI_API_KEY) {
      try {
        const result = await this.generateViaGemini(cleanPrompt);
        if (result && result.nodes && result.nodes.length > 0) {
          return { ...result, source: 'gemini' };
        }
      } catch (err) {
        console.warn('[AI Generation] Gemini call failed, falling back to Deterministic:', err.message);
      }
    }

    // 3. High quality Deterministic Rule-Based Graph Builder
    return {
      ...this.generateDeterministicWorkflow(cleanPrompt),
      source: 'deterministic-rules',
    };
  }

  async generateViaOpenRouter(prompt) {
    const systemPrompt = this.getSystemPrompt();
    const res = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'google/gemini-2.0-flash-exp:free',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a workflow graph for: "${prompt}"` },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://agentflow.io',
          'X-Title': 'Agentflow AI',
        },
        timeout: 15000,
      }
    );

    const content = res.data.choices?.[0]?.message?.content;
    return this.parseAndValidateGraph(content, prompt);
  }

  async generateViaGemini(prompt) {
    const systemPrompt = this.getSystemPrompt();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
    
    const res = await axios.post(
      url,
      {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nUser Request: ${prompt}` }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      },
      { timeout: 15000 }
    );

    const content = res.data.candidates?.[0]?.content?.parts?.[0]?.text;
    return this.parseAndValidateGraph(content, prompt);
  }

  parseAndValidateGraph(jsonString, prompt) {
    if (!jsonString) throw new Error('Empty AI response');
    const cleaned = jsonString.replace(/^```json/g, '').replace(/```$/g, '').trim();
    const parsed = JSON.parse(cleaned);
    
    if (!parsed.name) parsed.name = `AI: ${prompt.slice(0, 40)}...`;
    if (!parsed.description) parsed.description = `Generated workflow based on prompt: "${prompt}"`;
    if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new Error('Invalid graph: nodes array missing');
    }
    if (!Array.isArray(parsed.edges)) parsed.edges = [];
    return parsed;
  }

  getSystemPrompt() {
    return `You are Agentflow's Workflow Architect AI. Output ONLY valid JSON representing a complete React Flow graph matching this schema:
{
  "name": "Workflow Name",
  "description": "Short explanation",
  "tags": ["tag1", "tag2"],
  "nodes": [
    {
      "id": "node_1",
      "type": "trigger" | "action" | "ai" | "logic",
      "position": { "x": 100, "y": 150 },
      "data": {
        "label": "Node Label",
        "category": "trigger" | "action" | "ai" | "logic",
        "provider": "gmail" | "slack" | "discord" | "google-sheets" | "llm" | "system",
        "action": "send_email" | "read_emails" | "post_message" | "send_message" | "append_row" | "read_range" | "prompt" | "sentiment_analysis" | "summarize" | "condition" | "filter",
        "config": { "key": "value" }
      }
    }
  ],
  "edges": [
    {
      "id": "edge_1_2",
      "source": "node_1",
      "target": "node_2",
      "animated": true
    }
  ]
}
Position nodes logically with x increasing by 320 for sequential steps. Return ONLY the JSON object.`;
  }

  generateDeterministicWorkflow(prompt) {
    const lower = prompt.toLowerCase();
    const timestamp = Date.now();

    // 1. Email Triage & Support Routing
    if (lower.includes('email') || lower.includes('support') || lower.includes('inbox') || lower.includes('ticket')) {
      return {
        name: 'AI Customer Support Email Triage',
        description: 'Monitors incoming support emails, classifies urgency and sentiment using AI, alerts on Slack, and appends to Google Sheets.',
        tags: ['Customer Support', 'Email', 'Slack', 'AI Classification'],
        nodes: [
          {
            id: 'node_trigger',
            type: 'trigger',
            position: { x: 80, y: 160 },
            data: {
              label: 'Gmail New Inquiries',
              category: 'trigger',
              provider: 'gmail',
              action: 'read_emails',
              config: { query: 'is:unread label:support', maxResults: 5 },
            },
          },
          {
            id: 'node_ai_analyze',
            type: 'ai',
            position: { x: 420, y: 160 },
            data: {
              label: 'AI Sentiment & Priority Classifier',
              category: 'ai',
              provider: 'llm',
              action: 'sentiment_analysis',
              config: {
                model: 'gemini-1.5-flash',
                promptTemplate: 'Analyze the sentiment and extract key issue summary from email snippet: {{node_trigger.output.messages[0].snippet}}',
              },
            },
          },
          {
            id: 'node_slack_alert',
            type: 'action',
            position: { x: 760, y: 80 },
            data: {
              label: 'Slack Escalation Alert',
              category: 'action',
              provider: 'slack',
              action: 'post_message',
              config: {
                channel: '#customer-support-leads',
                text: '🚨 *New Support Ticket*\n*Priority*: High\n*Summary*: {{node_ai_analyze.output.analysis}}\n*Sender*: {{node_trigger.output.messages[0].from}}',
              },
            },
          },
          {
            id: 'node_sheets_log',
            type: 'action',
            position: { x: 760, y: 260 },
            data: {
              label: 'Google Sheets Audit Record',
              category: 'action',
              provider: 'google-sheets',
              action: 'append_row',
              config: {
                spreadsheetId: 'support_log_sheet_id',
                range: 'Tickets!A:E',
                values: ['{{timestamp}}', '{{node_trigger.output.messages[0].from}}', '{{node_ai_analyze.output.sentiment}}', 'PROCESSED'],
              },
            },
          },
        ],
        edges: [
          { id: 'e_trig_ai', source: 'node_trigger', target: 'node_ai_analyze', animated: true },
          { id: 'e_ai_slack', source: 'node_ai_analyze', target: 'node_slack_alert', animated: true },
          { id: 'e_ai_sheets', source: 'node_ai_analyze', target: 'node_sheets_log', animated: true },
        ],
      };
    }

    // 2. Incident Management & Discord / Slack Alerts
    if (lower.includes('discord') || lower.includes('slack') || lower.includes('alert') || lower.includes('incident') || lower.includes('monitor')) {
      return {
        name: 'DevOps Incident & Real-Time Alert Dispatcher',
        description: 'Captures system webhook events, performs automated impact summarization with AI, and notifies Discord and Slack channels.',
        tags: ['DevOps', 'Discord', 'Slack', 'Incidents'],
        nodes: [
          {
            id: 'node_webhook',
            type: 'trigger',
            position: { x: 80, y: 160 },
            data: {
              label: 'Monitoring Webhook Ingest',
              category: 'trigger',
              provider: 'system',
              action: 'webhook',
              config: { event: 'alert.fired', severity: 'warning' },
            },
          },
          {
            id: 'node_ai_summary',
            type: 'ai',
            position: { x: 420, y: 160 },
            data: {
              label: 'AI Incident Summarizer',
              category: 'ai',
              provider: 'llm',
              action: 'summarize',
              config: {
                promptTemplate: 'Summarize root cause and remediation steps for event: {{node_webhook.input.payload}}',
              },
            },
          },
          {
            id: 'node_discord',
            type: 'action',
            position: { x: 760, y: 100 },
            data: {
              label: 'Discord War Room Channel',
              category: 'action',
              provider: 'discord',
              action: 'send_message',
              config: {
                channelId: 'devops-incidents',
                content: '⚠️ **Incident Alert**: {{node_ai_summary.output.summary}}',
              },
            },
          },
          {
            id: 'node_slack',
            type: 'action',
            position: { x: 760, y: 240 },
            data: {
              label: 'Slack On-Call Channel',
              category: 'action',
              provider: 'slack',
              action: 'post_message',
              config: {
                channel: '#devops-oncall',
                text: '🔴 High Priority Incident: {{node_ai_summary.output.summary}}',
              },
            },
          },
        ],
        edges: [
          { id: 'e_web_ai', source: 'node_webhook', target: 'node_ai_summary', animated: true },
          { id: 'e_ai_discord', source: 'node_ai_summary', target: 'node_discord', animated: true },
          { id: 'e_ai_slack', source: 'node_ai_summary', target: 'node_slack', animated: true },
        ],
      };
    }

    // 3. Invoice & Finance Pipeline
    if (lower.includes('invoice') || lower.includes('finance') || lower.includes('billing') || lower.includes('sheet') || lower.includes('report')) {
      return {
        name: 'Automated Invoice Processing & Ledger Sync',
        description: 'Ingests new invoice files, extracts line items with AI, stores ledger rows in Google Sheets, and sends confirmation emails.',
        tags: ['Finance', 'Invoices', 'Google Sheets', 'Gmail'],
        nodes: [
          {
            id: 'node_invoice_trigger',
            type: 'trigger',
            position: { x: 80, y: 160 },
            data: {
              label: 'Invoice Inbound Stream',
              category: 'trigger',
              provider: 'system',
              action: 'manual',
              config: { source: 'invoice_upload' },
            },
          },
          {
            id: 'node_ai_extract',
            type: 'ai',
            position: { x: 420, y: 160 },
            data: {
              label: 'AI Line-Item & Total Extractor',
              category: 'ai',
              provider: 'llm',
              action: 'prompt',
              config: {
                promptTemplate: 'Extract vendor name, invoice date, currency, total amount, and line items.',
              },
            },
          },
          {
            id: 'node_sheets_append',
            type: 'action',
            position: { x: 760, y: 100 },
            data: {
              label: 'Append to Finance Ledger',
              category: 'action',
              provider: 'google-sheets',
              action: 'append_row',
              config: {
                spreadsheetId: 'finance_master_ledger',
                range: '2026_Invoices!A:F',
                values: ['{{node_ai_extract.output.vendor}}', '{{node_ai_extract.output.total}}', 'Approved'],
              },
            },
          },
          {
            id: 'node_gmail_confirm',
            type: 'action',
            position: { x: 760, y: 240 },
            data: {
              label: 'Send Vendor Confirmation',
              category: 'action',
              provider: 'gmail',
              action: 'send_email',
              config: {
                to: 'billing@vendor.com',
                subject: 'Invoice Processed Successfully',
                body: 'Your invoice has been verified by Agentflow AI and scheduled for payment.',
              },
            },
          },
        ],
        edges: [
          { id: 'e_inv_ai', source: 'node_invoice_trigger', target: 'node_ai_extract', animated: true },
          { id: 'e_ai_sheets', source: 'node_ai_extract', target: 'node_sheets_append', animated: true },
          { id: 'e_ai_mail', source: 'node_ai_extract', target: 'node_gmail_confirm', animated: true },
        ],
      };
    }

    // 4. General Automation Default Graph
    return {
      name: `Automated Pipeline: ${prompt.slice(0, 35)}`,
      description: `Autonomous agentic workflow orchestrating triggers, AI reasoning, and multi-channel notifications for "${prompt}"`,
      tags: ['Automation', 'Multi-Agent', 'Agentflow'],
      nodes: [
        {
          id: 'node_start',
          type: 'trigger',
          position: { x: 80, y: 160 },
          data: {
            label: 'Workflow Trigger Event',
            category: 'trigger',
            provider: 'system',
            action: 'manual',
            config: { description: 'Initiates workflow pipeline execution' },
          },
        },
        {
          id: 'node_ai_reasoning',
          type: 'ai',
          position: { x: 420, y: 160 },
          data: {
            label: 'Agentic AI Reasoning Step',
            category: 'ai',
            provider: 'llm',
            action: 'prompt',
            config: {
              promptTemplate: `Process context based on objective: ${prompt}`,
            },
          },
        },
        {
          id: 'node_action_dispatch',
          type: 'action',
          position: { x: 760, y: 160 },
          data: {
            label: 'Operations Notification Dispatch',
            category: 'action',
            provider: 'slack',
            action: 'post_message',
            config: {
              channel: '#operations',
              text: `✅ Completed automated execution for: "${prompt}"`,
            },
          },
        },
      ],
      edges: [
        { id: 'e_start_ai', source: 'node_start', target: 'node_ai_reasoning', animated: true },
        { id: 'e_ai_action', source: 'node_ai_reasoning', target: 'node_action_dispatch', animated: true },
      ],
    };
  }
}

module.exports = new AIService();
