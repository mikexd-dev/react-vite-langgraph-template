import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface MockDataResponse {
  status: string;
  message: string;
  timestamp: string;
  data: {
    test_items: string[];
    version: string;
    is_custom_endpoint: boolean;
  };
}

interface EchoResponse {
  status: string;
  echo: {
    message: string;
    data: Record<string, any>;
  };
  timestamp: string;
  processed_by: string;
}

export function TestCustomEndpoints() {
  const [mockData, setMockData] = useState<MockDataResponse | null>(null);
  const [echoResponse, setEchoResponse] = useState<EchoResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get the API URL - use localhost for dev, environment variable for production
  const apiUrl = import.meta.env.DEV 
    ? "http://localhost:2024" 
    : (import.meta.env.VITE_LANGGRAPH_API_URL || "http://localhost:8123");
  const apiKey = import.meta.env.VITE_LANGGRAPH_API_KEY;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  // Add API key header if it exists
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  const testGetEndpoint = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/api/mock-data`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MockDataResponse = await response.json();
      setMockData(data);
      console.log("Mock data received:", data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error fetching mock data:", err);
    } finally {
      setLoading(false);
    }
  };

  const testPostEndpoint = async () => {
    setLoading(true);
    setError(null);
    try {
      const testPayload = {
        message: "Hello from frontend!",
        data: {
          timestamp: new Date().toISOString(),
          test: true,
          randomNumber: Math.floor(Math.random() * 100),
        },
      };

      const response = await fetch(`${apiUrl}/api/test-echo`, {
        method: "POST",
        headers,
        body: JSON.stringify(testPayload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: EchoResponse = await response.json();
      setEchoResponse(data);
      console.log("Echo response received:", data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error posting to echo endpoint:", err);
    } finally {
      setLoading(false);
    }
  };

  const testInfoEndpoint = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/api/info`, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Info:", data);
      alert(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error fetching API info:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 m-4 bg-neutral-900 text-neutral-100">
      <h2 className="text-2xl font-bold mb-4">Test Custom Endpoints</h2>
      <p className="text-sm text-neutral-400 mb-4">
        Testing custom FastAPI endpoints alongside LangGraph API
      </p>
      <p className="text-xs text-neutral-500 mb-4">
        API URL: {apiUrl}
      </p>

      <div className="space-y-4">
        <div className="flex gap-2">
          <Button
            onClick={testGetEndpoint}
            disabled={loading}
            variant="secondary"
          >
            Test GET /api/mock-data
          </Button>
          <Button
            onClick={testPostEndpoint}
            disabled={loading}
            variant="secondary"
          >
            Test POST /api/test-echo
          </Button>
          <Button
            onClick={testInfoEndpoint}
            disabled={loading}
            variant="secondary"
          >
            Get API Info
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-500 rounded text-red-400">
            Error: {error}
          </div>
        )}

        {mockData && (
          <div className="p-3 bg-green-900/20 border border-green-500 rounded">
            <h3 className="font-semibold text-green-400 mb-2">Mock Data Response:</h3>
            <pre className="text-xs text-neutral-300">
              {JSON.stringify(mockData, null, 2)}
            </pre>
          </div>
        )}

        {echoResponse && (
          <div className="p-3 bg-blue-900/20 border border-blue-500 rounded">
            <h3 className="font-semibold text-blue-400 mb-2">Echo Response:</h3>
            <pre className="text-xs text-neutral-300">
              {JSON.stringify(echoResponse, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Card>
  );
}