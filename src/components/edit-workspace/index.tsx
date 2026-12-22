import type {FC} from "react";
import React, { useCallback, useEffect, useState} from "react";
import {Box, Button, CircularProgress, Typography} from "@mui/material";
import PlaceIcon from "@mui/icons-material/Place";
import {useIntl} from "react-intl";
import type {LocationResource, OrganisationResource} from "../../types";
import {sortByNames} from "../../utils";
import useApiClient from "../../hooks/useApiClient";
import AddByName from "../add-by-name";
import EditLocation from "../edit-location";
import EditOrganisation from "../edit-organisation";

interface EditWorkspaceProps {
  /** left out together with locationIds, everything can be edited */
  organisationIds?: string[];
  locationIds?: string[];
}

interface Records {
  organisations: OrganisationResource[];
  locations: LocationResource[];
}

const treeButtonSx = { justifyContent: 'flex-start', textAlign: 'left' };

// where the tree is stacked above the editor, a picked location would otherwise open out of sight
const revealPanel = (panel: HTMLElement | null) => {
  if (panel && panel.getBoundingClientRect().top > window.innerHeight / 2) {
    panel.scrollIntoView?.({ behavior: 'smooth' });
  }
};

const EditWorkspace: FC<EditWorkspaceProps> = ({ organisationIds, locationIds }) => {
  const intl = useIntl();
  const organisationApi = useApiClient<'organisations'>('organisations');
  const locationApi = useApiClient<'locations'>('locations');
  const [records, setRecords] = useState<Records>();
  const [selectedId, setSelectedId] = useState<string>();

  const refresh = useCallback(async () => {
    try {
      const [organisations, allLocations] = await Promise.all([organisationApi.all(), locationApi.all()]);
      const locations = allLocations.filter(({ id }) => !locationIds || locationIds.includes(id)).toSorted(sortByNames);
      const visibleIds = organisationIds ?? (locationIds && locations.map(({ organisationId }) => organisationId));

      setRecords({
        organisations: organisations.filter(({ id }) => !visibleIds || visibleIds.includes(id)).toSorted(sortByNames),
        locations,
      });
    } catch (error) {
      console.error(error);
    }
  }, [organisationApi, locationApi, organisationIds, locationIds]);

  useEffect(() => {
    // fetching on mount, the state is set once the records arrived
    // oxlint-disable-next-line react/set-state-in-effect
    refresh();
  }, [refresh]);

  if (!records) {return <CircularProgress />;}

  const { organisations, locations } = records;
  // a location owner can only edit the locations, not the organisation around them
  const canEditOrganisations = !locationIds;
  const fallback = canEditOrganisations ? organisations[0] : locations[0];
  const location = locations.find(({ id }) => id === (selectedId ?? fallback?.id));
  const organisation = organisations.find(({ id }) => id === (location?.organisationId ?? selectedId))
    ?? organisations[0];

  return (
    <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '260px minmax(0, 1fr)' } }}>
      <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {organisations.map(({ id, name }) => (
          <Box key={id} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {canEditOrganisations ? (
              <Button
                variant={!location && organisation?.id === id ? 'contained' : 'text'}
                color={!location && organisation?.id === id ? 'primary' : 'inherit'}
                aria-current={!location && organisation?.id === id}
                sx={treeButtonSx}
                onClick={() => setSelectedId(id)}
              >
                {name}
              </Button>
            ) : (
              <Typography variant="h6" component="h2">{name}</Typography>
            )}
            {(!canEditOrganisations || organisation?.id === id) && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pl: canEditOrganisations ? 2 : 0 }}>
                {locations.filter((l) => l.organisationId === id).map((l) => (
                  <Button
                    key={l.id}
                    variant={location?.id === l.id ? 'contained' : 'outlined'}
                    aria-current={location?.id === l.id}
                    startIcon={<PlaceIcon />}
                    sx={treeButtonSx}
                    onClick={() => setSelectedId(l.id)}
                  >
                    {l.name}
                  </Button>
                ))}
                {canEditOrganisations && (
                  <AddByName
                    label={intl.formatMessage({ id: 'input.location.name.new' })}
                    onAdd={(newName) => locationApi.create({ name: newName, organisationId: id }).then(refresh)}
                  />
                )}
              </Box>
            )}
          </Box>
        ))}
        {!organisationIds && !locationIds && (
          <AddByName
            label={intl.formatMessage({ id: 'input.organisation.name.new' })}
            onAdd={(name) => organisationApi.create({ name }).then(refresh)}
          />
        )}
      </Box>
      {location && (
        <Box key={location.id} ref={selectedId ? revealPanel : undefined} sx={{ scrollMarginTop: 72 }}>
          <EditLocation initialState={location} onChange={refresh} />
        </Box>
      )}
      {!location && organisation && (
        <EditOrganisation key={organisation.id} initialState={organisation} onChange={refresh} />
      )}
    </Box>
  );
};

export default EditWorkspace;
