import { sdk } from '../sdk'
import { manageSmtp } from './manageSmtp'

export const actions = sdk.Actions.of().addAction(manageSmtp)
