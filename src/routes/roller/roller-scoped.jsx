import { useNavigate, useParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { Box, Card, Grid, Paper, Stack, Typography } from "@mui/material";
import { Cloud as CloudIcon } from "@mui/icons-material";

import PreparedRollsList from "../../components/roller/PreparedRollsList";
import PrepareRoll from "../../components/roller/PrepareRoll";
import { SignIn } from "../../components/auth";
import Layout from "../../components/Layout";
import CustomHeader2 from "../../components/common/CustomHeader2";
import Roll from "../../components/roller/Roll";
import RoomBar from "../../components/roller/RoomBar";
import { toChatRoll } from "../../components/roller/rooms";
import { useTranslate } from "../../translation/translate";
import { useDatabaseContext } from "../../context/useDatabaseContext";
import { useChatChannelStore } from "../../stores/chatChannelStore";
import {
  rollerChannelId,
  useRollerChatStore,
} from "../../stores/rollerChatStore";

function RollerScoped() {
  const { t } = useTranslate();
  const {
    dbMode,
    requestModeSwitch,
    cloudUser,
    authLoading,
    cloudAdapter,
    localAdapter,
  } = useDatabaseContext();
  const [name, setName] = useState("");
  const isCloud = dbMode === "cloud";
  const joinedRoom = useRollerChatStore((s) => s.joinedRoom);
  const navigate = useNavigate();

  const changeMode = (mode) => {
    requestModeSwitch(mode);
    if (mode === "cloud" && joinedRoom) {
      navigate(`/roller/${encodeURIComponent(joinedRoom)}`, { replace: true });
    }
  };

  if (isCloud && authLoading) {
    return null;
  }

  if (isCloud && !cloudUser) {
    return (
      <Layout>
        <Stack spacing={2} sx={{ py: 2 }}>
          <RoomBar mode={dbMode} onModeChange={changeMode} toggleOnly />
          <Paper
            elevation={3}
            sx={{
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <CloudIcon color="primary" />
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                flex: 1,
                minWidth: 200,
              }}
            >
              {t("You have to be logged in to access this feature")}
            </Typography>
            <SignIn />
          </Paper>
        </Stack>
      </Layout>
    );
  }

  return (
    <Layout>
      <RollerRoom
        key={dbMode}
        db={isCloud ? cloudAdapter : localAdapter}
        mode={dbMode}
        onModeChange={changeMode}
        uid={isCloud ? cloudUser.uid : "local-user"}
        name={name}
        setName={setName}
      />
    </Layout>
  );
}

function RollerRoom({ db, mode, onModeChange, uid, name, setName }) {
  const { scope } = useParams();
  const isCloud = mode === "cloud";
  const joinRoom = useRollerChatStore((s) => s.join);
  const setJoinedRoom = useRollerChatStore((s) => s.setJoinedRoom);

  useEffect(() => {
    if (isCloud) setJoinedRoom(scope);
  }, [isCloud, scope, setJoinedRoom]);

  useEffect(() => {
    if (!isCloud) return;
    useChatChannelStore.getState().setActiveChannel(rollerChannelId(scope));
    return () => {
      useRollerChatStore.getState().leave();
      useChatChannelStore.getState().setActiveChannel("global");
    };
  }, [isCloud, scope]);

  useEffect(() => {
    if (!isCloud) return;
    joinRoom(scope, async ({ speaker, roll }) => {
      const timestamp = new Date();
      try {
        await db.addDoc(db.collection("rolls"), {
          uid,
          username: name || speaker || "",
          scope: scope,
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
  }, [db, isCloud, joinRoom, scope, name, uid]);

  const savePreparedRoll = async (dice, modifier, label) => {
    const data = {
      uid,
      scope: scope,
      dice: dice,
      modifier: modifier,
      label: label,
      timestamp: new Date(),
    };

    try {
      await db.addDoc(db.collection("rolls-prepared"), data);
    } catch {
      // Handle error silently
    }
  };

  const saveRoll = async (roll) => {
    try {
      await db.setDoc(db.doc("rolls", roll.id), roll);
    } catch {
      // Handle error silently
    }
  };

  const createRoll = async (dice, modifier, label) => {
    const timestamp = new Date();
    const data = {
      uid,
      username: name,
      scope: scope,
      dice: dice,
      modifier: modifier,
      label: label,
      attempts: [
        {
          timestamp: timestamp,
          attempt: [],
        },
      ],
      timestamp: timestamp,
    };

    for (let i = 0; i < dice.length; i++) {
      const randomValues = window.crypto.getRandomValues(new Uint32Array(1));
      const size = parseInt(dice[i].slice(1));

      data.attempts[0].attempt.push((randomValues[0] % size) + 1);
    }

    try {
      await db.addDoc(db.collection("rolls"), data);
    } catch {
      // Handle error silently
    }
  };

  return (
    <Grid container spacing={2} sx={{ justifyContent: "center", py: 2 }}>
      <Grid sx={{ order: 1 }} size={12}>
        <RoomBar
          key={scope}
          mode={mode}
          onModeChange={onModeChange}
          scope={scope}
          name={name}
          onNameChange={setName}
        />
      </Grid>

      <Grid sx={{ order: 3 }} size={12}>
        <PrepareRoll
          savePreparedRoll={savePreparedRoll}
          createRoll={createRoll}
        />
      </Grid>
      <Grid
        sx={{ order: { xs: 6, md: 5 } }}
        size={{
          xs: 12,
          md: 8,
        }}
      >
        <RollList
          db={db}
          isCloud={isCloud}
          scope={scope}
          saveRoll={saveRoll}
          uid={uid}
        />
      </Grid>
      <Grid
        sx={{ order: { xs: 5, md: 6 } }}
        size={{
          xs: 12,
          md: 4,
        }}
      >
        <PreparedRolls
          db={db}
          isCloud={isCloud}
          uid={uid}
          scope={scope}
          createRoll={createRoll}
        />
      </Grid>
    </Grid>
  );
}

function PreparedRolls({ db, isCloud, uid, scope, createRoll }) {
  const { t } = useTranslate();
  const preparedRollsQuery = useMemo(
    () =>
      db.query(
        db.collection("rolls-prepared"),
        ...(isCloud
          ? [db.where("uid", "==", uid), db.where("scope", "==", scope)]
          : []),
        db.orderBy("timestamp", "desc"),
      ),
    [db, isCloud, uid, scope],
  );

  const deletePreparedRoll = (id) => {
    return async () => {
      try {
        await db.deleteDoc(db.doc("rolls-prepared", id));
      } catch (e) {
        console.debug(e);
      }
    };
  };

  const [rolls] = db.useCollectionData(preparedRollsQuery);

  const handleRoll = (roll) => {
    return () => {
      createRoll(roll.dice, roll.modifier, roll.label);
    };
  };

  return (
    <Card>
      <CustomHeader2 headerText={t("Prepared Rolls")} />
      <Box sx={{ px: 2 }}>
        <PreparedRollsList
          rolls={rolls}
          handleRoll={handleRoll}
          handleDelete={deletePreparedRoll}
        />
      </Box>
    </Card>
  );
}

function RollList({ db, isCloud, scope, saveRoll, uid }) {
  const rollsQuery = useMemo(
    () =>
      db.query(
        db.collection("rolls"),
        ...(isCloud ? [db.where("scope", "==", scope)] : []),
        db.orderBy("timestamp", "desc"),
      ),
    [db, isCloud, scope],
  );

  const [rolls] = db.useCollectionData(rollsQuery);
  const setRoomMessages = useRollerChatStore((s) => s.setMessages);

  useEffect(() => {
    if (isCloud) setRoomMessages(rolls.map(toChatRoll));
  }, [isCloud, rolls, setRoomMessages]);

  return (
    <Stack spacing={1} sx={{ marginBottom: 10 }}>
      {rolls.map((roll, i) => {
        return (
          <Roll
            key={i}
            roll={roll}
            saveRoll={saveRoll}
            currentUser={isCloud ? uid : roll.uid}
          />
        );
      })}
    </Stack>
  );
}

export default RollerScoped;
