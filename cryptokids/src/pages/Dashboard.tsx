import React, { useEffect, useState } from "react";
import {
  addChild,
  deleteChild,
  updateChild,
  listenToChildren,
  addChore,
  deleteChore,
  listenToChores,
  addStoreItem,
  deleteStoreItem,
  listenToStoreItems,
  addFine,
  deleteFine,
  listenToFines,
  applyFineToChild,
  listenToNotifications,
  deleteNotification
} from "../services/firestoreService";
import { useAuth } from "../context/AuthContext";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState<any[]>([]);
  const [childName, setChildName] = useState("");
  const [chores, setChores] = useState<any[]>([]);
  const [chore, setChore] = useState({
    title: "",
    description: "",
    value: 0,
    frequency: "One-time",
    assignedTo: "",
    dayOfWeek: "", // ✅ Add this line
    
  });
    const [storeItems, setStoreItems] = useState<any[]>([]);
  const [item, setItem] = useState({ name: "", price: 0, description: "" });
  const [fines, setFines] = useState<any[]>([]);
  const [fine, setFine] = useState({ reason: "", amount: 0 });
  const [notifications, setNotifications] = useState<any[]>([]);

  const familyId = user?.familyId;

  useEffect(() => {
    if (!familyId) return;

    const unsubChildren = listenToChildren(familyId, setChildren);
    const unsubChores = listenToChores(familyId, setChores);
    const unsubStore = listenToStoreItems(familyId, setStoreItems);
    const unsubFines = listenToFines(familyId, setFines);
    const unsubNotifications = listenToNotifications(familyId, setNotifications);

    return () => {
      unsubChildren();
      unsubChores();
      unsubStore();
      unsubFines();
      unsubNotifications();
    };
  }, [familyId]);

  const handleAddChild = () => {
    if (childName.trim()) {
      addChild(familyId!, childName.trim());
      setChildName("");
    }
  };

  const handleAddChore = () => {
    if (chore.title && chore.assignedTo) {
      addChore(familyId!, chore);
      setChore({ title: "", description: "", value: 0, frequency: "One-time", assignedTo: "" });
    }
  };

  const handleAddItem = () => {
    if (item.name && item.price > 0) {
      addStoreItem(familyId!, item);
      setItem({ name: "", price: 0, description: "" });
    }
  };

  const handleAddFine = () => {
    if (fine.reason && fine.amount > 0) {
      addFine(familyId!, fine);
      setFine({ reason: "", amount: 0 });
    }
  };
  const handleDeleteNotification = async (id: string) => {
    if (!user?.familyId) return;
    try {
      await deleteNotification(user.familyId, id);
    } catch (err) {
      console.error("Failed to delete notification", err);
    }
  };
  

  return (
    <div>
      <h2>Parent Dashboard</h2>

      {/* Children Section */}
      <section>
        <h3>Children</h3>
        <input
          type="text"
          value={childName}
          onChange={(e) => setChildName(e.target.value)}
          placeholder="Child name"
        />
        <button onClick={handleAddChild}>Add Child</button>
        {children.map((c) => (
          <div key={c.id}>
            <strong>{c.name}</strong>
            <p>Token Mint Address:</p>
            <input
              type="text"
              value={c.tokenMintAddress || ""}
              onChange={(e) =>
                updateChild(c.id, { tokenMintAddress: e.target.value })
              }
              onBlur={() => {}}
            />
            <button onClick={() => deleteChild(c.id)}>Delete</button>
          </div>
        ))}
      </section>

      {/* Chores Section */}
      <section>
        <h3>Chores</h3>
        <input
          type="text"
          placeholder="Title"
          value={chore.title}
          onChange={(e) => setChore({ ...chore, title: e.target.value })}
        />
        <input
          type="text"
          placeholder="Description"
          value={chore.description}
          onChange={(e) => setChore({ ...chore, description: e.target.value })}
        />
        <input
          type="number"
          placeholder="Value"
          value={chore.value}
          onChange={(e) => setChore({ ...chore, value: +e.target.value })}
        />
        <select
          value={chore.frequency}
          onChange={(e) => setChore({ ...chore, frequency: e.target.value })}
        >
          <option>One-time</option>
          <option>Daily</option>
          <option>Weekly</option>
        </select>
        {chore.frequency === "Weekly" && (
  <select
    value={chore.dayOfWeek || ""}
    onChange={(e) =>
      setChore({ ...chore, dayOfWeek: e.target.value })
    }
  >
    <option value="">Select day of the week</option>
    <option value="Monday">Monday</option>
    <option value="Tuesday">Tuesday</option>
    <option value="Wednesday">Wednesday</option>
    <option value="Thursday">Thursday</option>
    <option value="Friday">Friday</option>
    <option value="Saturday">Saturday</option>
    <option value="Sunday">Sunday</option>
  </select>
)}

        <select
          value={chore.assignedTo}
          onChange={(e) => setChore({ ...chore, assignedTo: e.target.value })}
        >
          <option>Assign to child...</option>
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button onClick={handleAddChore}>Add Chore</button>

        <ul>
          {chores.map((c) => (
            <li key={c.id}>
              {c.title}
              {c.description && ` — ${c.description}`}
              {c.frequency && ` (${c.frequency})`}
              {c.assignedTo && (
                <> {" "} <em>for {children.find((ch) => ch.id === c.assignedTo)?.name}</em></>
              )}
              <button onClick={() => deleteChore(c.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
  <h3>Notifications</h3>
  <ul>
    {notifications.map((n: any) => (
      <li key={n.id}>
        <strong>{n.type?.toString?.()}</strong>: {n.message?.toString?.()}{" "}
        <br />
        <small>
          {n.timestamp?.seconds
            ? new Date(n.timestamp.seconds * 1000).toLocaleString()
            : "No timestamp"}
        </small>
        <br />
        <button onClick={() => handleDeleteNotification(n.id)}>
          Delete
        </button>
      </li>
    ))}
  </ul>
</section>


      {/* Store Items */}
      <section>
        <h3>Store Items</h3>
        <input
          type="text"
          placeholder="Name"
          value={item.name}
          onChange={(e) => setItem({ ...item, name: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price"
          value={item.price}
          onChange={(e) => setItem({ ...item, price: +e.target.value })}
        />
        <input
          type="text"
          placeholder="Description"
          value={item.description}
          onChange={(e) => setItem({ ...item, description: e.target.value })}
        />
        <button onClick={handleAddItem}>Add Item</button>

        <ul>
          {storeItems.map((i) => (
            <li key={i.id}>
              {i.name} – Price: {i.price}
              {i.description && ` (${i.description})`}
              <button onClick={() => deleteStoreItem(i.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      {/* Fines */}
      <section>
        <h3>Fines</h3>
        <input
          type="text"
          placeholder="Reason"
          value={fine.reason}
          onChange={(e) => setFine({ ...fine, reason: e.target.value })}
        />
        <input
          type="number"
          placeholder="Amount"
          value={fine.amount}
          onChange={(e) => setFine({ ...fine, amount: +e.target.value })}
        />
        <button onClick={handleAddFine}>Add Fine</button>

        <ul>
          {fines.map((f) => (
            <li key={f.id}>
              {f.reason} – Deduct: {f.amount}
              <button onClick={() => deleteFine(f.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default Dashboard;
