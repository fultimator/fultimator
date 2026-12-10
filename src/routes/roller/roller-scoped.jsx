import { useParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  orderBy,
  query,
  setDoc,
  where,
  useAuthState,
  useCollectionData,
} from "@platform/db";
import {
  Box,
  Card,
  Grid,
  Paper,
  Stack,
  Typography,
  TextField,
} from "@mui/material";
import { Cloud as CloudIcon } from "@mui/icons-material";

import { auth, firestore } from "@platform/db";
import PreparedRollsList from "../../components/roller/PreparedRollsList";
import PrepareRoll from "../../components/roller/PrepareRoll";
import { SignIn } from "../../components/auth";
import Layout from "../../components/Layout";
import CustomHeader2 from "../../components/common/CustomHeader2";
import Roll from "../../components/roller/Roll";
import ShareLink from "../../components/roller/ShareLink";
import { useTranslate } from "../../translation/translate";
import { useChatChannelStore } from "../../stores/chatChannelStore";
import {
  rollerChannelId,
  useRollerChatStore,
} from "../../stores/rollerChatStore";

function toChatRoll(roll) {
  const results = roll.attempts[roll.attempts.length - 1].attempt.map(
    (value, i) => ({ sides: Number(roll.dice[i].slice(1)), value }),
  );

  return {
    id: roll.id,
    createdAt: new Date(roll.timestamp.toDate?.() ?? roll.timestamp).getTime(),
    speaker: roll.username,
    kind: "generic",
    roll: {
      counts: {},
      results,
      modifier: roll.modifier,
      total: results.reduce((sum, r) => sum + r.value, roll.modifier),
    },
  };
}

function RollerScoped() {
  const { t } = useTranslate();
  const [user, loading, error] = useAuthState(auth);
  if (error) {
    console.error(error);
  }

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <Layout>
        <Paper
          elevation={3}
          sx={{
            p: 2,
            mb: 2,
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
      </Layout>
    );
  }

  return <RollerScopedAuthenticated user={user} />;
}

function RollerScopedAuthenticated({ user }) {
  const { t } = useTranslate();
  const { scope } = useParams();
  const [name, setName] = useState("");
  const joinRoom = useRollerChatStore((s) => s.join);

  useEffect(() => {
    useChatChannelStore.getState().setActiveChannel(rollerChannelId(scope));
    return () => {
      useRollerChatStore.getState().leave();
      useChatChannelStore.getState().setActiveChannel("global");
    };
  }, [scope]);

  useEffect(() => {
    joinRoom(scope, async ({ speaker, roll }) => {
      const timestamp = new Date();
      try {
        await addDoc(collection(firestore, "rolls"), {
          uid: user.uid,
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
  }, [joinRoom, scope, name, user.uid]);

  const savePreparedRoll = async (dice, modifier, label) => {
    const data = {
      uid: user.uid,
      scope: scope,
      dice: dice,
      modifier: modifier,
      label: label,
      timestamp: new Date(),
    };

    try {
      const rollsPreparedRef = collection(firestore, "rolls-prepared");
      await addDoc(rollsPreparedRef, data);
    } catch {
      // Handle error silently
    }
  };

  const saveRoll = async (roll) => {
    const ref = doc(firestore, "rolls", roll.id);
    try {
      await setDoc(ref, roll);
    } catch {
      // Handle error silently
    }
  };

  const createRoll = async (dice, modifier, label) => {
    const timestamp = new Date();
    const data = {
      uid: user.uid,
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
      const rollsRef = collection(firestore, "rolls");
      await addDoc(rollsRef, data);
    } catch {
      // Handle error silently
    }
  };

  return (
    <Layout>
      <Grid container spacing={2} sx={{ justifyContent: "center", py: 2 }}>
        <Grid sx={{ order: 1 }} size={12}>
          <Paper
            elevation={3}
            sx={{ p: 2, display: "flex", flexWrap: "wrap", gap: 2 }}
          >
            <Box sx={{ flex: "2 1 300px" }}>
              <ShareLink scope={scope} />
            </Box>
            <TextField
              id="name"
              label={t("Set name to display here:")}
              value={name}
              onChange={(e) => {
                return setName(e.target.value);
              }}
              size="small"
              sx={{
                flex: "1 1 200px",
                "& .MuiInputBase-root, & .MuiInputLabel-root": {
                  fontSize: "1.05rem",
                },
              }}
            ></TextField>
          </Paper>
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
          <RollList scope={scope} saveRoll={saveRoll} user={user} />
        </Grid>
        <Grid
          sx={{ order: { xs: 5, md: 6 } }}
          size={{
            xs: 12,
            md: 4,
          }}
        >
          <PreparedRolls user={user} scope={scope} createRoll={createRoll} />
        </Grid>
      </Grid>
    </Layout>
  );
}

function PreparedRolls({ user, scope, createRoll }) {
  const { t } = useTranslate();
  const preparedRollsQuery = useMemo(
    () =>
      query(
        collection(firestore, "rolls-prepared"),
        where("uid", "==", user.uid),
        where("scope", "==", scope),
        orderBy("timestamp", "desc"),
      ),
    [user.uid, scope],
  );

  const deletePreparedRoll = (id) => {
    return async () => {
      try {
        const res = await deleteDoc(doc(firestore, "rolls-prepared", id));
        console.debug(res);
      } catch (e) {
        console.debug(e);
      }
    };
  };

  const [rolls, _success, _err] = useCollectionData(preparedRollsQuery, {
    idField: "id",
  });

  // console.debug(success, err);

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

function RollList({ scope, saveRoll, user }) {
  const rollsQuery = useMemo(
    () =>
      query(
        collection(firestore, "rolls"),
        where("scope", "==", scope),
        orderBy("timestamp", "desc"),
      ),
    [scope],
  );

  const [rolls] = useCollectionData(rollsQuery, {
    idField: "id",
  });
  const setRoomMessages = useRollerChatStore((s) => s.setMessages);

  useEffect(() => {
    setRoomMessages((rolls ?? []).map(toChatRoll));
  }, [rolls, setRoomMessages]);

  return (
    <Stack spacing={1} sx={{ marginBottom: 10 }}>
      {rolls?.map((roll, i) => {
        return (
          <Roll
            key={i}
            roll={roll}
            saveRoll={saveRoll}
            currentUser={user.uid}
          />
        );
      })}
    </Stack>
  );
}

export default RollerScoped;
