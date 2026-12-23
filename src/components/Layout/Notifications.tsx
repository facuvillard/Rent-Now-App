import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { getNotifications, readNotification, type Notification } from 'api';
import { dateTime, time } from 'utils/format';
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Popover from "@mui/material/Popover";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import NotificationsIcon from "@mui/icons-material/Notifications";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import { useNavigate } from "react-router-dom";
import * as Routes from "constants/routes";

const POLL_MS = 30_000;

const Notifications = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [items, setItems] = useState<Notification[]>([]);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const load = useCallback(() => {
    // Un fallo puntual conserva la lista anterior; el próximo ciclo reintenta.
    getNotifications().then(setItems, () => {});
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    window.addEventListener('focus', load);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [load]);

  const handleOpen = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleClick = (item: Notification) => {
    if (!item.read) readNotification(item.id).then(load, () => {});
    handleClose();
    if (item.type === 'RESERVA_FINALIZADA' && item.bookingId) {
      navigate(Routes.CREATE_OPINION, { state: { bookingId: item.bookingId } });
    } else if (item.bookingId) {
      navigate(Routes.CONSULTAR_RESERVAS);
    }
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <>
      <IconButton
        onClick={handleOpen}
        aria-label="Notificaciones"
        sx={{
          color: "#FAFAFA",
          "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
        }}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Popover
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        open={open}
        onClose={handleClose}
        anchorEl={anchorEl}
        PaperProps={{
          sx: {
            width: 320,
            maxWidth: "90vw",
            borderRadius: 3,
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            overflow: "hidden",
          },
        }}
      >
        <Box sx={{ p: 2, backgroundColor: "#1E293B", color: "#FFFFFF" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Notificaciones
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)" }}>
            {unreadCount > 0 ? `${unreadCount} sin leer` : "Estás al día"}
          </Typography>
        </Box>
        <Divider />
        <List dense sx={{ maxHeight: 360, overflowY: "auto", p: 0 }}>
          {items.length > 0 ? (
            items.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() => handleClick(item)}
                selected={!item.read}
                sx={{
                  borderBottom: "1px solid rgba(0,0,0,0.06)",
                  py: 1.5,
                  px: 2,
                  backgroundColor: !item.read ? "rgba(252, 201, 49, 0.08)" : "transparent",
                  "&.Mui-selected": {
                    backgroundColor: "rgba(252, 201, 49, 0.12)",
                  },
                }}
              >
                {!item.read && (
                  <FiberNewIcon sx={{ color: "#FCC931", mr: 1, fontSize: 22 }} />
                )}
                <ListItemText
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: !item.read ? 700 : 500 }}>
                      {item.message}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {item.spaceName && `${item.spaceName} • `}
                      {item.startTime && item.endTime ? `${dateTime(item.startTime)} - ${time(item.endTime)}` : ""}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))
          ) : (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                ¡No tienes notificaciones aún!
              </Typography>
            </Box>
          )}
        </List>
      </Popover>
    </>
  );
};

export default Notifications;
