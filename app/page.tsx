"use client";

import { openDB } from "@/utils/database";
import { useEffect } from "react";

// import { useDB1 } from "@/utils/hooks/useDB";

const page = () => {
  // event based version
  // const db = useDB1();

  // promise + event based version
  // const db = useDB2;

  useEffect(() => {
    let db: IDBDatabase | null = null;
    let isMount = true;

    async function onFinish() {
      try {
        if (!isMount) {
          db?.close();
          return;
        }
        db = await openDB();
        console.log(db);
        console.log(db.name === "social_app");
        console.log(db.version === 3);
        console.log(db.objectStoreNames.length === 0);
      } catch (error) {
        console.error(error);
      }
    }

    onFinish();

    return () => {
      db?.close();
      isMount = false;
    };
  }, []);

  console.log("render");

  return <div>page</div>;
};

export default page;
