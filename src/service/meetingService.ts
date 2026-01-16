import { API } from 'aws-amplify'
import { MeetingInfo } from 'types'

export async function createMeeting(): Promise<MeetingInfo> {
  const response = await API.post('fretstop', '/api/chime/meeting', {
    body: {}
  })
  return response as MeetingInfo
}

export async function joinMeeting(
  meetingIdToJoin: string
): Promise<MeetingInfo> {
  const response = await API.post('fretstop', '/api/chime/meeting', {
    body: { meetingId: meetingIdToJoin }
  })
  return response as MeetingInfo
}
