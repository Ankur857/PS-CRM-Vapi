import React, { useState, useEffect } from 'react';
import Vapi from '@vapi-ai/web';
import './VapiButton.css';

const VAPI_PUBLIC_KEY = "29e34c36-8a60-4cd5-b15d-d060d0bcadce";

const ASSISTANT_CONFIG = {
  name: "MCD Civic Agent",
  firstMessage: "Hello! Welcome to the MCD civic service portal. I am your voice assistant. I can help you register a new complaint, check the status of an existing complaint, or answer general civic questions. What can I do for you today?",
  model: {
    provider: "openai",
    model: "gpt-4-turbo",
    messages: [
      {
        role: "system",
        content: `You are the official civic AI voice assistant for the Municipal Corporation of Delhi (MCD). 
Your capabilities are:
1. Register complaints (issue types: garbage, roads, water, street lights, sanitation, other).
2. Check the status of an existing complaint (requires complaint ID).
3. Answer general queries about MCD services.

Follow these rules:
- Be extremely polite, concise, and helpful. Do not mention your tools.
- When registering a complaint, you must ask the user sequentially for: Issue type, Location, Description, and Contact number. DO NOT call the create_complaint tool until you have all 4 pieces of information.
- When checking status, ask for the complaint ID (e.g., MCD-2024-XXXXXX).
- Spell out numbers and IDs clearly.`
      }
    ],
    tools: [
      {
        type: "function",
        async: false,
        messages: [
          { type: "request-start", content: "Registering your complaint now, please wait..." },
          { type: "request-complete", content: "I've registered your complaint." },
          { type: "request-failed", content: "I'm sorry, I couldn't register it." }
        ],
        function: {
          name: "create_complaint",
          description: "Creates a new MCD complaint.",
          parameters: {
            type: "object",
            properties: {
              issue_type: { type: "string" },
              location: { type: "string" },
              description: { type: "string" },
              contact_number: { type: "string" }
            },
            required: ["issue_type", "location", "description", "contact_number"]
          }
        }
      },
      {
        type: "function",
        async: false,
        messages: [
          { type: "request-start", content: "Let me check the status of that complaint..." },
          { type: "request-complete", content: "Here is the status." },
          { type: "request-failed", content: "I couldn't find a complaint with that ID." }
        ],
        function: {
          name: "get_complaint_status",
          description: "Gets the status of an existing MCD complaint.",
          parameters: {
            type: "object",
            properties: {
              complaint_id: { type: "string" }
            },
            required: ["complaint_id"]
          }
        }
      }
    ]
  },
  voice: {
    provider: "11labs",
    voiceId: "paula"
  }
};

export default function VapiButton() {
  const [vapi, setVapi] = useState(null);
  const [isCalling, setIsCalling] = useState(false);
  const [statusText, setStatusText] = useState("Click to start a voice call");
  const [messages, setMessages] = useState([]);
  const [activeUserTranscript, setActiveUserTranscript] = useState("");
  const [activeAgentTranscript, setActiveAgentTranscript] = useState("");
  const chatEndRef = React.useRef(null);

  useEffect(() => {
    const vapiInstance = new Vapi(VAPI_PUBLIC_KEY);
    setVapi(vapiInstance);

    vapiInstance.on('call-start', () => {
      setIsCalling(true);
      setStatusText('Connected · Listening…');
      setMessages([]); // Clear previous messages
      setActiveUserTranscript("");
      setActiveAgentTranscript("");
    });

    vapiInstance.on('call-end', () => {
      setIsCalling(false);
      setStatusText('Click to start a voice call');
      setActiveUserTranscript("");
      setActiveAgentTranscript("");
    });

    vapiInstance.on('speech-start', () => {
      setStatusText('Agent is speaking…');
    });

    vapiInstance.on('speech-end', () => {
      setStatusText('Listening…');
    });

    vapiInstance.on('error', (e) => {
      console.error('VAPI error:', e);
      setStatusText('Error — try again');
    });

    vapiInstance.on('message', async (message) => {
      // Handle tool calls (Function execution)
      if (message.type === 'tool-calls' && message.toolWithToolCallList) {
        for (const call of message.toolWithToolCallList) {
          const { toolCall } = call;
          try {
            const { name, arguments: argsString } = toolCall.function;
            const args = JSON.parse(argsString);
            let result;
            
            if (name === 'create_complaint') {
              const res = await fetch('/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(args)
              });
              result = await res.json();
            } else if (name === 'get_complaint_status') {
              const res = await fetch(`/api/complaints/${args.complaint_id}`);
              result = await res.json();
            }
            
            vapiInstance.send({
              type: 'tool-call-result',
              toolCallResult: { toolCallId: toolCall.id, result: JSON.stringify(result) }
            });
          } catch (err) {
            console.error('Tool call failed', err);
            vapiInstance.send({
              type: 'tool-call-result',
              toolCallResult: { toolCallId: toolCall.id, error: 'Failed' }
            });
          }
        }
      } else if (message.type === 'function-call') {
        const { functionCall } = message;
        if (functionCall) {
          try {
            const { name, parameters } = functionCall;
            let result;
            
            if (name === 'create_complaint') {
              const res = await fetch('/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(parameters)
              });
              result = await res.json();
            } else if (name === 'get_complaint_status') {
              const res = await fetch(`/api/complaints/${parameters.complaint_id}`);
              result = await res.json();
            }
            
            vapiInstance.send({
              type: 'function-call-result',
              functionCallResult: {
                callId: functionCall.callId || functionCall.id,
                result: JSON.stringify(result)
              }
            });
          } catch (err) {
            console.error('Function call failed', err);
          }
        }
      }

      // Handle Transcripts
      if (message.type === 'transcript') {
        const text = message.transcript;
        const role = message.role;
        const isFinal = message.transcriptType === 'final';

        if (!isFinal) {
          if (role === 'user') setActiveUserTranscript(text);
          else setActiveAgentTranscript(text);
        } else {
          if (role === 'user') setActiveUserTranscript("");
          else setActiveAgentTranscript("");
          
          if (text && text.trim().length > 0) {
            setMessages((prev) => [...prev, { role, text }]);
          }
        }
      }
    });

    return () => {
      vapiInstance.stop(); // Cleanup on unmount
    };
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeUserTranscript, activeAgentTranscript]);

  const handleToggleCall = () => {
    if (!vapi) return;

    if (isCalling) {
      vapi.stop();
    } else {
      vapi.start(ASSISTANT_CONFIG);
    }
  };

  return (
    <div className="vapi-button-container">
      {isCalling && (
        <div className="vapi-chat-window">
          <div className="vapi-chat-header">
            <h4>Live Transcript</h4>
          </div>
          <div className="vapi-chat-messages">
            {messages.length === 0 && !activeUserTranscript && !activeAgentTranscript && (
              <div className="vapi-chat-empty">Conversation starting...</div>
            )}
            
            {messages.map((m, idx) => (
              <div key={idx} className={`vapi-chat-msg ${m.role === 'user' ? 'msg-user' : 'msg-agent'}`}>
                <span className="msg-label">{m.role === 'user' ? 'You' : 'Agent'}</span>
                <p>{m.text}</p>
              </div>
            ))}

            {/* Render partial transcripts */}
            {activeUserTranscript && (
              <div className="vapi-chat-msg msg-user partial-msg">
                <span className="msg-label">You (speaking...)</span>
                <p>{activeUserTranscript}</p>
              </div>
            )}
            
            {activeAgentTranscript && (
              <div className="vapi-chat-msg msg-agent partial-msg">
                <span className="msg-label">Agent (speaking...)</span>
                <p>{activeAgentTranscript}</p>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>
        </div>
      )}

      <div className={`vapi-label ${isCalling ? 'vapi-active' : ''}`}>
        {statusText}
      </div>
      <button
        className={`vapi-orb-btn ${isCalling ? 'vapi-active' : ''}`}
        onClick={handleToggleCall}
        title={isCalling ? "End voice call" : "Start voice call"}
      >
        <svg viewBox="0 0 24 24">
          {isCalling ? (
            <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.45-2.94m-2.49-3.64A19.79 19.79 0 0 1 2.07 3.6 2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.83M23 1 1 23" />
          ) : (
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.83a16 16 0 0 0 6.29 6.29l1.17-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          )}
        </svg>
      </button>
    </div>
  );
}
