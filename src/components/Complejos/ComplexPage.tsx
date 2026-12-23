import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, Link as MuiLink, Typography } from '@mui/material';
import { getComplex, getSlots, getSpaces } from 'api';
import { useAuth } from 'auth/AuthProvider';
import { LOGIN } from 'constants/routes';
import { sportName } from 'constants/sports';
import Loading from 'components/utils/Loading';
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

  if (venue.error || !venue.data) return <Loading error={venue.error} />;
  const [complex, spaces] = venue.data;
  const list = slots.data?.date === date ? slots.data.list : undefined;

  const chosenSpace = spaces.find((s) => s.id === params.get('cancha'));
  const chosen = list?.find((s) => s.startTime === params.get('turno') && s.availableSpaceIds.includes(chosenSpace?.id ?? ''));
  const close = () => setParams({ fecha: date }, { replace: true });

  return (
    <>
      <Typography variant="h1">{complex.name}</Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{address(complex)}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2.5 }}>
        <MuiLink href={mapsUrl(complex)} target="_blank" rel="noopener noreferrer" sx={{ py: 1.25 }}>Ver en el mapa</MuiLink>
        {complex.phone && <MuiLink href={`tel:${complex.phone}`} sx={{ py: 1.25 }}>Llamar al {complex.phone}</MuiLink>}
      </Box>
      <DayStrip value={date} onChange={(fecha) => setParams({ fecha }, { replace: true })} />
      {!list && <Loading error={slots.error} />}
      {list && spaces.map((space) => {
        const free = list.filter((s) => s.availableSpaceIds.includes(space.id));
        return (
          <Card key={space.id} component="section" aria-label={space.name} sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <div>
                <Typography variant="h2">{space.name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>{sportName(space.spaceType)}</Typography>
              </div>
              <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                <Typography variant="h2" component="p">{money((space.price * space.turnMinutes) / 60)}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>por {space.turnMinutes} min</Typography>
              </Box>
            </Box>
            {groupSlots(date, free).map((group) => (
              <Box key={group.name} sx={{ mt: 1.5 }}>
                <Typography variant="body2" component="h3" sx={{ color: 'text.secondary', mb: 0.5 }}>{group.name}</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 1 }}>
                  {group.slots.map((s) => (
                    <Button key={s.startTime} variant="outlined" sx={{ minWidth: 0, px: 0 }}
                      onClick={() => setParams({ fecha: date, cancha: space.id, turno: s.startTime }, { replace: true })}>
                      {time(s.startTime)}
                    </Button>
                  ))}
                </Box>
              </Box>
            ))}
            {!free.length && <Typography sx={{ mt: 1.5 }}>No quedan turnos ese día. Probá con otro.</Typography>}
          </Card>
        );
      })}
      {list && !spaces.length && <Alert severity="info">Este complejo todavía no cargó canchas.</Alert>}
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
