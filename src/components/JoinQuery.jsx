import React from "react";
import QuerySection from "./QuerySection";
import { queryDataStore } from "@/lib/queryDataStore";

function JoinQuery() {
  const querys = queryDataStore.join;
  const title = "Join";
  const description =
    "Real-world queries rarely touch a single table. These examples demonstrate JOINs across the full schema.";
  return (
    <QuerySection
      data={querys}
      sectionTitle={title}
      sectionDescription={description}
      sectionId="join"
    ></QuerySection>
  );
}

export default JoinQuery;
