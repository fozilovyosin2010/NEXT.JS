import { useEffect } from "react";
import { openDB } from "../database";

// event based
// export const useDB1 = () => {
//   useEffect(() => {
//     let isMounted = true;
//     let db: IDBDatabase | null = null;
//     openDB(
//       (res) => {
//         if (!isMounted) {
//           db?.close();
//           return;
//         }
//         db = res;
//         console.log(db.name);
//       },
//       (err) => console.error(err),
//     );

//     return () => {
//       isMounted = false;
//       db?.close();
//     };
//   }, []);
// };
