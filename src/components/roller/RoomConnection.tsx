import { useEffect } from "react";
import { useLocation } from "react-router";
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { firestore } from "../../firebase";
import { useDatabaseContext } from "../../context/useDatabaseContext";
import { useChatChannelStore } from "../../stores/chatChannelStore";
import {
  rollerChannelId,
  useRollerChatStore,
} from "../../stores/rollerChatStore";
import { toChatRoll, type RoomRoll } from "./rooms";

const HISTORY_LIMIT = 20;

export default function RoomConnection() {
  const { pathname } = useLocation();
  const { dbMode, cloudUser } = useDatabaseContext();
  const joinedRoom = useRollerChatStore((s) => s.joinedRoom);
  const uid = cloudUser?.uid;
  const onCloudRollerPage =
    pathname.startsWith("/roller/") && dbMode === "cloud";
  const room = uid && !onCloudRollerPage ? joinedRoom : null;

  useEffect(() => {
    if (!room || !uid) return;
    const { join, setMessages, leave } = useRollerChatStore.getState();
    const rolls = collection(firestore, "rolls");

    join(room, async ({ speaker, roll }) => {
      const timestamp = new Date();
      try {
        await addDoc(rolls, {
          uid,
          username: speaker || "",
          scope: room,
          dice: roll.results.map((r) => `d${r.sides}`),
          modifier: roll.modifier,
          label: "",
          attempts: [{ timestamp, attempt: roll.results.map((r) => r.value) }],
          timestamp,
        });
      } catch (e) {
        console.error(e);
      }
    });
    useChatChannelStore.getState().setActiveChannel(rollerChannelId(room));

    const unsubscribe = onSnapshot(
      query(
        rolls,
        where("scope", "==", room),
        orderBy("timestamp", "desc"),
        limit(HISTORY_LIMIT),
      ),
      (snapshot) =>
        setMessages(
          snapshot.docs.map((d) =>
            toChatRoll({ ...(d.data() as RoomRoll), id: d.id }),
          ),
        ),
      (error) => console.error(error),
    );

    return () => {
      unsubscribe();
      leave();
      const channels = useChatChannelStore.getState();
      if (channels.activeChannelId === rollerChannelId(room)) {
        channels.setActiveChannel("global");
      }
    };
  }, [room, uid]);

  useEffect(() => {
    if (!room) return;
    const channels = useChatChannelStore.getState();
    if (channels.activeChannelId === "global") {
      channels.setActiveChannel(rollerChannelId(room));
    }
  }, [pathname, room]);

  return null;
}
