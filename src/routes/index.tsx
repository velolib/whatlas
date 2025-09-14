import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { FileInput } from "@/components/ui/file-input";
import { Button } from "@/components/ui/button";
import { useFileStore } from "@/fileStore";

export const Route = createFileRoute("/")({
  component: App,
});

function App() {
  const navigate = useNavigate();
  const { setFile } = useFileStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium border border-blue-200/50 dark:border-blue-800/50">
            <Sparkles className="size-4" />
            whatlas is free and open source
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground">
            Discover Insights From
            <span className="text-blue-600 dark:text-blue-400">
              {" "}
              Your <span className="text-[#25D366]">WhatsApp</span> Chats
            </span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty max-w-lg mx-auto leading-relaxed">
            Upload your exported WhatsApp chat to instantly visualize and
            explore your chat's activity, top users, conversation patterns, and
            more.
          </p>
        </div>

        {/* Main Upload Card */}
        <Card className="pt-0 h-full flex flex-col">
          <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
            <div className="grid flex-1 gap-1">
              <CardTitle>Ready to Analyze Your Chat</CardTitle>
              <CardDescription>
                Drop your WhatsApp chat export here and get detailed chat
                insights in seconds. We support plain text exports from
                WhatsApp.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="relative space-y-6">
            <div className="space-y-3">
              <Label
                htmlFor="file"
                className="text-base font-medium leading-none"
              >
                Choose Your WhatsApp Chat File
              </Label>
              <FileInput
                accept=".txt,.zip"
                onChange={setSelectedFile}
                placeholder="Drop your WhatsApp chat export here or click to select"
              />
            </div>
          </CardContent>

          <CardFooter className="relative">
            <Button
              onClick={() => {
                if (selectedFile) {
                  setFile(null);
                  setFile(selectedFile);
                  navigate({ to: "/analysis" });
                }
              }}
              className="w-full h-12 text-base font-medium group bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 transition-all duration-200"
              disabled={!selectedFile}
            >
              Analyze Chat
            </Button>
          </CardFooter>
        </Card>

        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium border border-blue-200/50 dark:border-blue-800/50">
            All analysis is done locally in your browser.
          </div>
        </div>

        <Card className="pt-0 h-full flex flex-col">
          <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
            <div className="grid flex-1 gap-1">
              <CardTitle>Where to find your chats</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <span className="font-bold text-lg">1</span>
              <div className="ml-4">
                <p className="font-medium">Open WhatsApp</p>
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className="font-bold text-lg">2</span>
              <div className="ml-4">
                <p className="font-medium">Go to the chat you want to export</p>
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className="font-bold text-lg">3</span>
              <div className="ml-4">
                <p className="font-medium">
                  Tap on the contact or group name at the top to open chat
                  settings. On Android, click on the 3 dots on the top right
                  corner.
                </p>
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className="font-bold text-lg">4</span>
              <div className="ml-4">
                <p className="font-medium">
                  Scroll down and select "Export chat"
                </p>
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className="font-bold text-lg">5</span>
              <div className="ml-4">
                <p className="font-medium">
                  Choose "Without Media" for a smaller file size
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
