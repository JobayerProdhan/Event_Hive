import {
  createEventRepository,
  delete_event_repository,
  get_all_event_repository,
  get_single_event_repository,
  update_event_repository,
  type UpdateEventInput,
} from "./event.repository.js";

interface createEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export const createEventService = async (
  input: createEventInput,
  organaizerId: number,
) => {
  return await createEventRepository(input, organaizerId);
};

export const get_all_event_service = async (search?: string) => {
  return await get_all_event_repository(search);
};

export const get_single_event_service = async (id: number) => {
  return await get_single_event_repository(id);
};

export const update_event_service = async (
  id: number,
  organizer_id: number,
  input: UpdateEventInput,
) => {
  return update_event_repository(id, organizer_id, input);
};


export const delete_event_service  = async (
  id:number,
  organizer_id:number
) => {
  return await delete_event_repository(id,organizer_id);
}