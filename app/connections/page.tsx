"use client";

import { useEffect, useState } from "react";
import { checkLinearConnection, disconnectLinear } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function ConnectionsPage() {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    setLoading(true);
    const result = await checkLinearConnection();
    setIsConnected(result.connected);
    setUserEmail(result.user?.email || null);
    setLoading(false);
  };

  const handleConnect = () => {
    window.location.href = "/api/linear/oauth/start";
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect Linear?")) {
      return;
    }
    setDisconnecting(true);
    const result = await disconnectLinear();
    if (result.success) {
      setIsConnected(false);
    } else {
      alert(`Error: ${result.error}`);
    }
    setDisconnecting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Connections</h1>
              <p className="text-gray-600 mt-1">
                Manage your integrations and connections
              </p>
              {userEmail && (
                <p className="text-sm text-gray-500 mt-1">
                  Logged in as {userEmail}
                </p>
              )}
            </div>
            <Link href="/chat">
              <Button variant="outline">Back to Chat</Button>
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                    L
                  </div>
                  <div>
                    <CardTitle>Linear</CardTitle>
                    <CardDescription>
                      Connect your Linear workspace to manage issues with AI
                    </CardDescription>
                  </div>
                </div>
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                ) : (
                  <Badge
                    variant={isConnected ? "default" : "secondary"}
                    className={
                      isConnected
                        ? "bg-green-100 text-green-800 hover:bg-green-100"
                        : ""
                    }
                  >
                    {isConnected ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Connected
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3 mr-1" />
                        Not Connected
                      </>
                    )}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  {isConnected ? (
                    <div className="space-y-3">
                      <p>
                        ✓ Your Linear workspace is connected. You can now use AI
                        to search, create, and manage your Linear issues.
                      </p>
                      <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
                        <p className="text-sm text-blue-900 font-medium">
                          What you can do:
                        </p>
                        <ul className="mt-2 space-y-1 text-sm text-blue-800 list-disc list-inside">
                          <li>Search and find issues across your workspace</li>
                          <li>Create new issues with AI assistance</li>
                          <li>Update issue status and assignments</li>
                          <li>Get insights about your projects</li>
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <p>
                      Connect your Linear workspace to enable AI-powered issue
                      management. You&apos;ll be able to search, create, and
                      update issues directly through chat.
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {isConnected ? (
                    <>
                      <Button
                        variant="outline"
                        onClick={handleDisconnect}
                        disabled={disconnecting}
                      >
                        {disconnecting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Disconnecting...
                          </>
                        ) : (
                          "Disconnect"
                        )}
                      </Button>
                      <Button onClick={handleConnect} variant="secondary">
                        Reconnect
                      </Button>
                    </>
                  ) : (
                    <Button onClick={handleConnect}>Connect Linear</Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
