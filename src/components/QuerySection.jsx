import React from "react";
import { cn } from "@/lib/utils";
import { Description, Headings, Title } from "./Headings";
import Query from "./Query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

function QuerySection({ sectionId, data, sectionTitle, sectionDescription }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-red-500 text-6xl text-amber-50 font-bold">
        Cannnot loop &quot;data&quot; because it&apos;s &apos;{typeof data}&apos
      </div>
    );
  }
  const badgeColor = [
    "bg-orange-900/20 text-orange-400 border border-orange-800/50 px-2 py-0.5 text-[10px] font-bold",
    "bg-blue-900/20 text-blue-400 border border-blue-800/50 px-2 py-0.5 text-[10px] font-bold",
    "bg-rose-900/20 text-rose-400 border border-rose-800/50 px-2 py-0.5 text-[10px] font-bold",
    "bg-yellow-900/20 text-yellow-400 border border-yellow-800/50 px-2 py-0.5 text-[10px] font-bold",
    "bg-purple-900/20 text-purple-400 border border-purple-800/50 px-2 py-0.5 text-[10px] font-bold",
    "bg-green-900/20 text-green-400 border border-green-800/50 px-2 py-0.5 text-[10px] font-bold",
  ];

  const getBadgeColor = (text) => {
    if (!text) return badgeColor[0];
    const cleanText = text.trim().toUpperCase();

    let hash = 5381;
    for (let i = 0; i < cleanText.length; i++) {
      hash = (hash << 5) + hash + cleanText.charCodeAt(i);
    }

    return badgeColor[Math.abs(hash) % badgeColor.length];
  };

  const growthStyle = (value) => {
    if (typeof value !== "string") return "";

    const lowerVal = value.toLowerCase();
    const isRupiah = lowerVal.includes("rp");
    const isPercentage = lowerVal.includes("%");
    const isAnalytic = isRupiah || isPercentage;

    let classes = [];
    // if there currency, then "text-right"
    if (isRupiah) classes.push("text-right");
    if (isPercentage) classes.push("text-center");

    if (isAnalytic) {
      if (value.includes("-")) {
        classes.push("text-red-500");
      } else if (value.includes("+")) {
        classes.push("text-green-500");
      }
    }

    return classes.join(" ");
  };

  return (
    <div className="py-16 px-10" id={sectionId}>
      <Headings>
        <Title>{sectionTitle}</Title>
        <Description>{sectionDescription}</Description>
      </Headings>

      <Tabs defaultValue={data[0].value} className="w-full">
        <TabsList className="w-full">
          {data.map((query) => (
            <TabsTrigger key={query.id} value={query.value}>
              {query.value}
            </TabsTrigger>
          ))}
        </TabsList>

        {data.map((query) => (
          <TabsContent key={query.id} value={query.value}>
            <Headings variant="subDesc" className="w-full">
              <div className="flex justify-between mt-5">
                <Title variant="subTitle">{query.title}</Title>
                <div className="flex space-x-3">
                  {query.skills.map((skill, skillIndex) => (
                    <Badge
                      key={skillIndex}
                      className={cn("uppercase", getBadgeColor(skill))}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              <Description variant="subDesc">{query.desc}</Description>
            </Headings>
            <Query>{query.sql}</Query>

            <Table>
              <TableHeader className="bg-accent">
                <TableRow>
                  {Object.keys(query.tables[0]).map((column) => (
                    <TableHead key={column} className="text-center">
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.tables.map((table, tableIndex) => (
                  <TableRow key={tableIndex}>
                    {Object.values(table).map((row, rowIndex) => (
                      <TableCell
                        key={`${tableIndex}-${rowIndex}`}
                        className={growthStyle(row)}
                      >
                        {row}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export default QuerySection;
