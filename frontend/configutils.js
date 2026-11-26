var repositoryBaseURL = 'https://repo.webosbrew.org/api/apps.json';
var repositoryNonfreeBaseURL = 'https://repo.webosbrew.org/api/non-free/apps.json';
// This channel's own catalog. It lists the channel itself, so its updates
// come from this repository's releases; the same app id in any other catalog
// (upstream's Homebrew Channel) is hidden, as installing it would replace
// this build. Always loaded, first.
var ownRepositoryURL = 'https://raw.githubusercontent.com/Edocsil90/Debloat-TV-Channel/main/repo/apps.json';
var channelAppId = 'org.webosbrew.hbchannel';

function getConfig() {
  var repositoriesConfig = {
    repositories: [],
    disableDefault: false,
    enableNonfree: false,
  };

  var storedConfig = window.localStorage['repositoriesConfig'];

  if (storedConfig === undefined) {
    return repositoriesConfig;
  }

  try {
    var parsed = JSON.parse(storedConfig);
    if (parsed.disableDefault !== undefined)
      repositoriesConfig.disableDefault = parsed.disableDefault;
    if (parsed.repositories !== undefined)
      repositoriesConfig.repositories = parsed.repositories;
    if (parsed.enableNonfree !== undefined)
      repositoriesConfig.enableNonfree = parsed.enableNonfree;
  } catch (err) {
    console.warn('Config load failed:', err);
  }

  return repositoriesConfig;
}

function getRepositories() {
  try {
    var repositoriesConfig = getConfig();
    var repos = [ownRepositoryURL].concat(repositoriesConfig.repositories.map(function (repo) { return repo.url; })
      .filter(function (url) { return url !== ownRepositoryURL; }));
    if (!repositoriesConfig.disableDefault) repos.push(repositoryBaseURL);
    if (repositoriesConfig.enableNonfree) repos.push(repositoryNonfreeBaseURL);
    return repos;
  } catch (err) {
    console.warn(err);
    return [ownRepositoryURL, repositoryBaseURL];
  }
}

function setConfig(config) {
  window.localStorage['repositoriesConfig'] = JSON.stringify(config);
  console.info(window.localStorage['repositoriesConfig']);
}

module.exports = {
  repositoryBaseURL: repositoryBaseURL,
  ownRepositoryURL: ownRepositoryURL,
  channelAppId: channelAppId,

  getRepositories: getRepositories,
  getConfig: getConfig,
  setConfig: setConfig,
};
