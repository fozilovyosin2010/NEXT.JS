"use client";

import { openDB } from "@/utils/database";
import { useEffect, useRef, useState } from "react";

// event based way
// import { useDB1 } from "@/utils/hooks/useDB";

// here fix bugs!
const Page = () => {
  // event based way
  // const db = useDB1();

  // promise + event based version

  // const [dbV4, setDbV4] = useState<IDBDatabase | null>(null);

  const dbV4Ref = useRef<null | IDBDatabase>(null);
  const isMount = useRef(true);

  useEffect(() => {
    let db: IDBDatabase | null = null;
    isMount.current = true;

    async function onFinish() {
      try {
        db = await openDB({ name: "social_app", version: 3 });

        if (!isMount.current) {
          db?.close();
          return;
        }

        console.log(db);
      } catch (error) {
        console.error(error);
      }
    }

    onFinish();

    return () => {
      db?.close();
      dbV4Ref.current?.close();

      isMount.current = false;
    };
  }, []);

  async function handleUpgrade() {
    dbV4Ref.current?.close();

    const db = await openDB({ name: "social_app", version: 4 });

    if (!isMount.current) {
      db.close();
      return;
    }

    dbV4Ref.current = db;
    console.log("upgrade to v4 is running");
  }

  return (
    <div className="p-2">
      <button
        className="p-1 border bg-[#ccc] font-medium"
        onClick={handleUpgrade}
      >
        upgrade version to 4
      </button>
    </div>
  );
};

export default Page;
