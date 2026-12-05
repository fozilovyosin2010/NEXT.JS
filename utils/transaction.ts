interface Iuser {
  id: string;
  name: string;
  age: number;
  job: string | null;
}
export const usersObj: Iuser = {
  id: "0293#13424",
  name: "Jordan",
  age: 18,
  job: "teacher",
};

function createTransaction(
  db: IDBDatabase,
  storeNames: string[] | string,
  mode: IDBTransactionMode,
) {
  const transaction = db.transaction(storeNames, mode);

  function getStore(storeName: string) {
    return transaction.objectStore(storeName);
  }

  return { transaction, getStore };
}

// centralized + unique | logic for transaction-events

function handleTransEvents(
  transaction: IDBTransaction,
  operationName: string,
  handleResolve: () => void,
  handleReject: (error: DOMException | null | Error) => void,
) {
  transaction.oncomplete = () => {
    handleResolve();
    console.log(
      `"${operationName}" transaction's operation(s) is/are commited!`,
    );
  };

  // this event bubbles only for errors. this event also could be bypassed using event.preventDefault()
  transaction.onerror = () => {
    console.error(`${operationName} - transaction Error:`, transaction.error);
  };

  // this event bubbles for errors and manual .abort()
  transaction.onabort = () => {
    handleReject(
      transaction.error ??
        new Error(`${operationName} transaction is aborted!`),
    );
    console.log(`${operationName} transaction is aborted!`);
  };
}

// this one only reads so readonly-mode suits it
function getUser(db: IDBDatabase, id: string): Promise<Iuser | null> {
  return new Promise((resolve, reject) => {
    const transactionName = "getUser";

    const { getStore, transaction } = createTransaction(
      db,
      "users",
      "readonly",
    );

    const store = getStore("users");

    let result: Iuser | null = null;

    const request = store.get(id);
    request.onsuccess = () => {
      const user = request.result;
      if (user === undefined) {
        console.log("User not found!");

        return;
      }
      result = user;
    };

    // u could not add this because transaction.error will cover this error
    // request.onerror = () => {
    //   reject(request.error);
    // };

    handleTransEvents(
      transaction,
      transactionName,
      () => resolve(result),
      (err) => reject(err),
    );
  });
}

function addUser(db: IDBDatabase, obj: Iuser): Promise<string> {
  return new Promise((resolve, reject) => {
    const transactionName = "addUser";

    const { getStore, transaction } = createTransaction(
      db,
      "users",
      "readwrite",
    );

    const store = getStore("users");

    const request = store.add(obj);
    request.onsuccess = () => {
      console.log('the operation "adding user" is successful!');
    };

    handleTransEvents(
      transaction,
      transactionName,
      () => resolve(`${transactionName} completed!`),
      (err) => reject(err),
    );
  });
}

function delUser(db: IDBDatabase, id: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const transactionName = "delUser";

    const { getStore, transaction } = createTransaction(
      db,
      "users",
      "readwrite",
    );

    const store = getStore("users");
    const request = store.delete(id);

    request.onsuccess = () => {
      console.log('the operation "deleting user" is successful!');
    };

    handleTransEvents(
      transaction,
      transactionName,
      () => resolve(`${transactionName} completed!`),
      (err) => reject(err),
    );
  });
}

function updateUser(db: IDBDatabase, obj: Iuser): Promise<string> {
  return new Promise((resolve, reject) => {
    const transactionName = "updateUser";

    const { getStore, transaction } = createTransaction(
      db,
      "users",
      "readwrite",
    );

    const store = getStore("users");

    const get_request = store.get(obj.id);
    get_request.onsuccess = () => {
      if (!get_request.result) {
        console.log("updateUser: user in not found!");

        reject("updateUser: user in not found!");
        transaction.abort();
        return;
      }

      const updateRequest = store.put(obj);
      updateRequest.onsuccess = () => {
        console.log("User is updated", updateRequest.result);
      };
      updateRequest.onerror = () => {
        reject(updateRequest.error);
      };
    };

    handleTransEvents(
      transaction,
      transactionName,
      () => resolve(`${transactionName} completed!`),
      (err) => reject(err),
    );
  });
}

export { getUser, addUser, delUser, updateUser };
