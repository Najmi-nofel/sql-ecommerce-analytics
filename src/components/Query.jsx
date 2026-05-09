"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  dracula,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import { Badge } from "./ui/badge";
import { useTheme } from "next-themes";

function Query(props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;

  const currentStyle = resolvedTheme === "light" ? oneLight : dracula;
  const { children } = props;
  return (
    <Card className="dark:bg-[#282a36] border-none overflow-hidden shadow-xl my-2 py-2">
      <CardHeader className="py-3 px-4 ">
        <CardTitle className="flex justify-between items-center">
          <div className="flex gap-2 ">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
          </div>
          <Badge
            variant="secondary"
            className="text-[10px] tracking-widest bg-muted-foreground font-bold"
          >
            PostgreSQL
          </Badge>
        </CardTitle>

        <CardContent className="px-0 min-w-0">
          <SyntaxHighlighter
            language="sql"
            style={currentStyle}
            wrapLongLines={true}
            codeTagProps={{
              style: {
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              },
            }}
            customStyle={{
              margin: 0,
              padding: "0",
              fontSize: "14px",
              lineHeight: "1.6",
              background: "transparent",
              whiteSpace: "pre-wrap",
              overflowX: "hidden",
              overflowWrap: "anywhere",
            }}
          >
            {children}
          </SyntaxHighlighter>
        </CardContent>
      </CardHeader>
    </Card>
  );
}

export default Query;
