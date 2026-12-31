// ErrorBoundary.js
import React, { Component } from "react";
import {
  Button,
  Container,
  Typography,
  List,
  ListItem,
  Paper,
  TextField,
  Box,
} from "@mui/material";
import axios from "axios";
import { isStaleChunkError, reloadForNewBuild } from "./pwa/staleBuild";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorList: [],
      message: "", // State for the message input
      contact: "", // State for the contact input (email or Discord)
      formSubmitted: false, // State to track if the form has been submitted
    };
  }

  static getDerivedStateFromError(_error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (isStaleChunkError(error) && reloadForNewBuild()) return;
    console.error("Error caught by Error Boundary:", error, errorInfo);
    this.setState((prevState) => ({
      errorList: [...prevState.errorList, { error, errorInfo }],
    }));
  }

  handleMessageChange = (event) => {
    this.setState({ message: event.target.value });
  };

  handleContactChange = (event) => {
    this.setState({ contact: event.target.value });
  };

  handleSendError = () => {
    const { errorList, message, contact } = this.state;

    // Validate input fields
    if (!contact || !message) {
      if (window.electron) {
        window.electron.alert(
          "Both message and contact information are required.",
        );
      } else {
        alert("Both message and contact information are required.");
      }
      return;
    }

    // Truncate message if it exceeds 2000 characters
    const truncatedMessage =
      message.length > 2000 ? message.slice(0, 2000) : message;

    // Truncate error details if they are too long
    const truncatedErrors = errorList.map((errorDetail) => ({
      error: {
        message:
          errorDetail.error.message.length > 2000
            ? errorDetail.error.message.slice(0, 2000)
            : errorDetail.error.message,
        stack:
          errorDetail.error.stack.length > 2000
            ? errorDetail.error.stack.slice(0, 2000)
            : errorDetail.error.stack,
      },
    }));

    // Prepare error report content
    const fullReportContent = `Error Report:\n\n${truncatedErrors
      .map(
        (errorDetail, index) =>
          `Error ${index + 1}: ${errorDetail.error.message}\nStack Trace: ${
            errorDetail.error.stack
          }`,
      )
      .join(
        "\n\n",
      )}\n\nUser Message: ${truncatedMessage}\n\nContact Info: ${contact}`;

    // Discord enforces a hard 2000-character limit on `content`.
    const DISCORD_CONTENT_LIMIT = 2000;
    const reportContent =
      fullReportContent.length > DISCORD_CONTENT_LIMIT
        ? `${fullReportContent.slice(0, DISCORD_CONTENT_LIMIT - 1)}…`
        : fullReportContent;

    // Send a message to a Discord webhook
    axios
      .post(import.meta.env.VITE_DISCORD_REPORT_BUG_WEBHOOK_URL, {
        content: reportContent,
      })
      .then(() => {
        if (window.electron) {
          window.electron.alert("Error report sent successfully!");
        } else {
          alert("Error report sent successfully!");
        }

        this.setState({ formSubmitted: true });
      })
      .catch((err) => {
        console.error("Failed to send error report:", err);
        if (window.electron) {
          window.electron.alert("Failed to send error report.");
        } else {
          alert("Failed to send error report.");
        }
      });
  };

  render() {
    if (this.state.hasError) {
      if (this.state.formSubmitted) {
        return (
          <Container>
            <Typography variant="h4" gutterBottom sx={{ mt: 2 }}>
              Thank you for your report. We will look into it.
            </Typography>
            <ReturnHomeButton />
          </Container>
        );
      }

      return (
        <Container>
          <Box
            sx={{
              mt: 2,
            }}
          >
            <Typography variant="h2" gutterBottom color={"error"}>
              Something went wrong. Please report the error below or contact us
              in the Discord server #support channel.
            </Typography>

            <ReturnHomeButton />
            <Paper
              sx={{
                mt: 2,
                p: 2,
              }}
            >
              <Typography variant="h6" gutterBottom>
                Error Details:
              </Typography>
              <List disablePadding>
                {this.state.errorList.map((errorDetail, index) => (
                  <ListItem
                    key={index}
                    sx={{
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 1,
                      px: 0,
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      "&:last-of-type": { borderBottom: "none" },
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{ color: "error.main", fontWeight: 600 }}
                    >
                      Error: {errorDetail.error.message}
                    </Typography>
                    <Typography
                      variant="body2"
                      component="pre"
                      sx={{
                        m: 0,
                        p: 1.25,
                        width: "100%",
                        overflowX: "auto",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        borderRadius: 1,
                        bgcolor: "action.hover",
                        color: "text.primary",
                      }}
                    >
                      {errorDetail.error.stack}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Paper>
            <Box
              sx={{
                mt: 2,
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1.5 }}>
                Please provide as much information as possible to help us
                diagnose the issue.
              </Typography>
              <TextField
                label="Your Email/Discord"
                variant="outlined"
                fullWidth
                value={this.state.contact}
                onChange={this.handleContactChange}
                sx={{ mb: 2 }}
              />
              <TextField
                label="Your Message"
                multiline
                rows={4}
                variant="outlined"
                fullWidth
                value={this.state.message}
                onChange={this.handleMessageChange}
                sx={{ mb: 2 }}
                slotProps={{
                  htmlInput: { maxLength: 2000 },
                }}
              />
              <Button
                variant="contained"
                color="primary"
                onClick={this.handleSendError}
                sx={{ mt: 2 }}
              >
                Send Error Report
              </Button>
            </Box>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

// Functional component for the return home button
const ReturnHomeButton = () => {
  const handleReturnHome = () => {
    if (window.electron) {
      window.electron.navigateHome();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <>
      <Button
        variant="contained"
        color="primary"
        onClick={handleReturnHome}
        sx={{ mt: 2 }}
      >
        Return to Home
      </Button>
      <Button
        href="https://discord.gg/aNEgvHm3Re"
        target="_blank"
        rel="noreferrer"
        variant="contained"
        sx={{ backgroundColor: "#7289da", fontWeight: "bold", mt: 2, ml: 1 }}
      >
        Discord
      </Button>
    </>
  );
};

export default ErrorBoundary;
