import type { Review } from 'api';
import { shortDate } from 'utils/format';
import React from "react";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Rating from "@mui/material/Rating";
import Box from "@mui/material/Box";

const ValoracionListItem = ({ review }: { review: Review }) => {
  return (
    <ListItem
      alignItems="flex-start"
      sx={{
        py: 2,
        px: 2.5,
        borderBottom: "1px solid rgba(226,232,240,0.8)",
      }}
    >
      <ListItemAvatar>
        <Avatar
          sx={{
            bgcolor: "#FCC931",
            color: "#1E293B",
            fontWeight: 700,
          }}
        >
          {review.clientName.charAt(0).toUpperCase() || "U"}
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1E293B" }}>
              {review.clientName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {shortDate(review.createdAt)}
            </Typography>
          </Box>
        }
        secondary={
          <Box sx={{ mt: 0.5 }}>
            <Rating value={review.score} readOnly size="small" sx={{ color: "#FCC931", mb: 0.5 }} />
            {review.comment && (
              <Typography variant="body2" color="text.primary" sx={{ fontStyle: "italic", mt: 0.5 }}>
                "{review.comment}"
              </Typography>
            )}
          </Box>
        }
      />
    </ListItem>
  );
};

export default ValoracionListItem;
