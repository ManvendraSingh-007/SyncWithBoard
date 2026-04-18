package websocket

import "encoding/json"

// Message represents the standard tldraw sync protocol message
type Message struct {
	Type string          `json:"type"`
	Data json.RawMessage `json:"data"`
}

// ConnectData is the data sent in the "connect" message
type ConnectData struct {
	Schema   json.RawMessage `json:"schema"`
	Protocol int             `json:"protocol"`
}

// PushData is the data sent in the "push" message
type PushData struct {
	Changes json.RawMessage `json:"changes"`
}

// PatchData is the data sent in the "patch" message
type PatchData struct {
	Changes json.RawMessage `json:"changes"`
}

// ErrorData is the data sent in an "error" message
type ErrorData struct {
	Message string `json:"message"`
}

// PushResultData is the data sent in a "push_result" message
type PushResultData struct {
	Result string `json:"result"` // "commit" or "rebase"
}
