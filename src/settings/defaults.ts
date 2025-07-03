import { Settings } from './types';

export const DefaultSettings: Settings = {
	githubToken: undefined,
	organizationGithubToken: {},
	embedIssues: true,
	embedFiles: true,
	labelDisplay: 'preview',
	autoOpenThreshold: 10,
	dateFormat: 'MMMM D, YYYY',
	showTotalComments: true,
};
