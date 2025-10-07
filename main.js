const { app, BrowserWindow } = require('electron')
var request = require('then-request');

const createWindow = (asc) => {
    const win = new BrowserWindow({
        webPreferences: {
            preload: 'C:\\Users\\user\\WebstormProjects\\linkbcp\\local-storage-sync.js',
        },
        width: 800,
        height: 600,
        parent: asc
    })

    win.loadURL('https://www.bestcoastpairings.com/')

    return win
}

app.whenReady().then(() => {
    const top = new BrowserWindow()
    const child = createWindow(top)

    let localStor

    child.webContents.on('ipc-message-sync', (e, channel, ...args) => {
        if (channel === 'local-storage') {
            localStor = JSON.parse(args[0])["AuthIdentityServiceProvider.web-app.accessToken"]
        }

        console.log(localStor)

        let team_Json = []

        request('GET', 'https://newprod-api.bestcoastpairings.com/v1/events/eaSTSDl4HxPS/players', {headers: {"client-id": "web-app"}}).done(function (res) {
            let json_body = JSON.parse(res.getBody('utf-8'))


            for (let player of json_body.active)
            {
                let firstName = player.user.firstName
                let lastName = player.user.lastName

                let teamName = player.teamPlayerId

                if (!team_Json.hasOwnProperty(teamName))
                {
                    team_Json[teamName] = []
                }

                request('GET', '\n' +
                    'https://newprod-api.bestcoastpairings.com/v1/armylists/' + player.listId, {headers: {"client-id": "web-app", "Authorization": "Bearer " + localStor}}).done(function (res) {
                    let armyList = JSON.parse(res.getBody('utf-8')).armyListText

                    team_Json[teamName].push({"firstName": firstName, "lastName": lastName, "list": armyList})

                    console.log(team_Json)
                })
            }

        })
    })

})