package admin_test

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/Infisical/infisical/tests/harness"
	"github.com/stretchr/testify/require"
)

func TestInstanceStatus_AuthentikLogin(t *testing.T) {
	// Setup
	tn := harness.From(t).NewTenant(t)

	// Action
	response, err := tn.Anonymous(t).GetInstanceStatusWithResponse(t.Context())

	// Assert
	require.NoError(t, err)
	require.Equal(t, http.StatusOK, response.StatusCode())
	var status struct {
		AuthentikLoginEnabled bool `json:"authentikLoginEnabled"`
	}
	require.NoError(t, json.Unmarshal(response.Body, &status))
	require.True(t, status.AuthentikLoginEnabled)
	require.NotContains(t, string(response.Body), "test-secret")
}
