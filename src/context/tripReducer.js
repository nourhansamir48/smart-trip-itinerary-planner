export function createDay(title) {
  return {
    id: crypto.randomUUID(),
    title,
    archived: false,
    activities: [],
    version: 1,
    lastModifiedAt: new Date().toISOString(),
  }
}

export function createActivity(data) {
  return {
    id: crypto.randomUUID(),
    title: data.title,
    notes: data.notes || '',
    duration: Number(data.duration),
    cost: Number(data.cost),
    tags: data.tags || [],
    version: 1,
    lastModifiedAt: new Date().toISOString(),
  }
}
export function createInitialState() {
  return {
    past: [],
    present: {
      id: crypto.randomUUID(),
      title: 'My Dream Trip',
      budget: 10000,
      days: [
        createDay('Unscheduled Ideas'),
        createDay('Day 1: Arrival'),
        createDay('Day 2: Exploring'),
      ],
    },
    future: [],
  }
}
function touch(item, changes, timestamp) {
  return {
    ...item,
    ...changes,
    version: item.version + 1,
    lastModifiedAt: timestamp,
  }
}
export function applyTripAction(trip, action) {
  const payload = action.payload
  const timestamp = action.timestamp

  switch (action.type) {
    case 'ADD_DAY':
      return {
        ...trip,
        days: [...trip.days, payload],
      }

    case 'RENAME_DAY':
      return {
        ...trip,
        days: trip.days.map((day) =>
          day.id === payload.id ? touch(day, { title: payload.title }, timestamp) : day,
        ),
      }

    case 'ARCHIVE_DAY':
      return {
        ...trip,
        days: trip.days.map((day) =>
          day.id === payload.id ? touch(day, { archived: true }, timestamp) : day,
        ),
      }

    case 'ADD_ACTIVITY':
      return {
        ...trip,
        days: trip.days.map((day) =>
          day.id === payload.dayId
            ? touch(
                day,
                {
                  activities: [...day.activities, payload.activity],
                },
                timestamp,
              )
            : day,
        ),
      }

    case 'UPDATE_ACTIVITY':
      return {
        ...trip,
        days: trip.days.map((day) =>
          day.id === payload.dayId
            ? touch(
                day,
                {
                  activities: day.activities.map((activity) =>
                    activity.id === payload.activityId
                      ? touch(activity, payload.changes, timestamp)
                      : activity,
                  ),
                },
                timestamp,
              )
            : day,
        ),
      }

    case 'DELETE_ACTIVITY':
      return {
        ...trip,
        days: trip.days.map((day) =>
          day.id === payload.dayId
            ? touch(
                day,
                {
                  activities: day.activities.filter(
                    (activity) => activity.id !== payload.activityId,
                  ),
                },
                timestamp,
              )
            : day,
        ),
      }

    case 'MOVE_ACTIVITY': {
      const { activityId, fromDayId, toDayId, beforeId } = payload

      const source = trip.days.find((day) => day.id === fromDayId)

      const destination = trip.days.find((day) => day.id === toDayId)

      const activity = source?.activities.find((item) => item.id === activityId)

      if (!activity || !destination || destination.archived) {
        return trip
      }

      if (fromDayId === toDayId && beforeId === activityId) {
        return trip
      }

      const movedActivity = touch(activity, {}, timestamp)

      return {
        ...trip,
        days: trip.days.map((day) => {
          if (day.id !== fromDayId && day.id !== toDayId) {
            return day
          }

          const activities = day.activities.filter((item) => item.id !== activityId)

          if (day.id === toDayId) {
            const index = activities.findIndex((item) => item.id === beforeId)

            activities.splice(index === -1 ? activities.length : index, 0, movedActivity)
          }

          return touch(day, { activities }, timestamp)
        }),
      }
    }

    case 'SET_BUDGET':
      return {
        ...trip,
        budget: Number(payload),
      }

    case 'SET_TITLE':
      return {
        ...trip,
        title: payload,
      }

    case 'REPLACE_TRIP':
      return payload

    default:
      return trip
  }
}
export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return action.payload

    case 'UNDO': {
      if (state.past.length === 0) return state

      const previous = state.past[state.past.length - 1]

      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
      }
    }

    case 'REDO': {
      if (state.future.length === 0) return state

      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1),
      }
    }

    default: {
      const next = applyTripAction(state.present, action)

      if (next === state.present) return state

      return {
        past: [...state.past, state.present],
        present: next,
        future: [],
      }
    }
  }
}
