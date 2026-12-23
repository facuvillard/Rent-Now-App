import { useLocation, useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Link as MuiLink, Paper, Typography } from '@mui/material';
import { getComplex, getSlots, getSpaces } from 'api';
import { useAuth } from 'auth/AuthProvider';
import { LOGIN } from 'constants/routes';
import { useLoad } from 'components/utils/useLoad';
import { address, mapsUrl, money, time, toDateInput } from 'utils/format';
import ConfirmDialog from './ConfirmDialog';
import DayStrip from './DayStrip';
import { groupSlots } from './groupSlots';

/** La fecha y el turno elegido van en la URL: así se conservan al pasar por el ingreso. */
export default function ComplexPage() {
  const { idComplejo } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const today = toDateInput(new Date());
  const date = params.get('fecha') || today;

  const venue = useLoad(() => Promise.all([getComplex(idComplejo!), getSpaces(idComplejo!)]), [idComplejo]);
  const slots = useLoad(async () => ({ date, list: await getSlots(idComplejo!, date) }), [idComplejo, date]);

  if (venue.error) return <Alert severity="error">{venue.error}</Alert>;
  if (!venue.data) return <CircularProgress />;
  const [complex, spaces] = venue.data;
  const list = slots.data?.date === date ? slots.data.list : undefined;

  const chosenSpace = spaces.find((s) => s.id === params.get('cancha'));
  const chosen = list?.find((s) => s.startTime === params.get('turno') && s.availableSpaceIds.includes(chosenSpace?.id ?? ''));
  const close = () => setParams({ fecha: date }, { replace: true });

  return (
    <>
      <Typography component="h1" variant="h5" fontWeight={800}>{complex.name}</Typography>
      <Typography color="text.secondary">
        {address(complex)} · <MuiLink href={mapsUrl(complex)} target="_blank" rel="noopener noreferrer">Ver en el mapa</MuiLink>
      </Typography>
      {complex.phone && <Typography color="text.secondary">Tel. {complex.phone}</Typography>}
      <DayStrip value={date} onChange={(fecha) => setParams({ fecha }, { replace: true })} />
      {slots.error && <Alert severity="error">{slots.error}</Alert>}
      {!list && !slots.error && <Box><CircularProgress size={24} /></Box>}
      {list && spaces.map((space) => {
        const free = list.filter((s) => s.availableSpaceIds.includes(space.id));
        return (
          <Paper key={space.id} component="section" aria-label={space.name} sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" component="h2">{space.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {space.spaceType} · {space.turnMinutes} min · {money(space.price)} por hora
            </Typography>
            {groupSlots(date, free).map((group) => (
              <Box key={group.name} mt={1.5}>
                <Typography variant="subtitle2" component="h3" color="text.secondary" mb={0.5}>{group.name}</Typography>
                <Box display="grid" gridTemplateColumns="repeat(4, 1fr)" gap={1}>
                  {group.slots.map((s) => (
                    <Button key={s.startTime} variant="outlined" color="inherit" sx={{ minWidth: 0, px: 0, minHeight: 44, borderColor: 'divider' }}
                      onClick={() => setParams({ fecha: date, cancha: space.id, turno: s.startTime }, { replace: true })}>
                      {time(s.startTime)}
                    </Button>
                  ))}
                </Box>
              </Box>
            ))}
            {!free.length && <Typography variant="body2">No quedan turnos ese día.</Typography>}
          </Paper>
        );
      })}
      <Button component={Link} to="/">Ver otros complejos</Button>
      {chosenSpace && chosen && (
        <ConfirmDialog
          complex={complex}
          space={chosenSpace}
          slot={chosen}
          loggedIn={!!user}
          onLogin={() => navigate(LOGIN, { state: { from: location } })}
          onClose={close}
          onTaken={slots.reload}
        />
      )}
    </>
  );
}
