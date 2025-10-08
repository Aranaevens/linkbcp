const {app, BrowserWindow} = require('electron')
var request = require('then-request')
const {execSync} = require('child_process')
const {createWriteStream} = require("node:fs");
const { jsPDF } = require("jspdf"); // will automatically load the node version

const doc = new jsPDF();

const createWindow = (asc) => {
    const win = new BrowserWindow({
        webPreferences: {
            preload: __dirname + '/local-storage-sync.js',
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

        request('GET', 'https://newprod-api.bestcoastpairings.com/v1/events/eaSTSDl4HxPS/players', {headers: {"client-id": "web-app"}}).done(async function (res) {
            let json_body = JSON.parse(res.getBody('latin1'))


            for (let [i, player] of json_body.active.entries()) {
                let firstName = player.user.firstName
                let lastName = player.user.lastName

                let teamName = player.teamPlayerId

                if (!team_Json.hasOwnProperty(teamName)) {
                    team_Json[teamName] = []
                }

                //setTimeout(() => {
                request('GET', 'https://newprod-api.bestcoastpairings.com/v1/armylists/' + player.listId, {
                    headers: {
                        "client-id": "web-app",
                        "Authorization": "Bearer " + localStor,
                        "env": "bcp",
                        "origin": "https://www.bestcoastpairings.com",
                        "priority": "u=1, i",
                        "referer": "https://www.bestcoastpairings.com/",
                        "sec-ch-ua": "\"Chromium\";v=\"140\", \"Not=A?Brand\";v=\"24\", \"Brave\";v=\"140\"",
                        "sec-ch-ua-mobile": "?0",
                        "sec-ch-ua-platform": "Windows",
                        "sec-fetch-mode": "cors",
                        "sec-fetch-site": "same-site",
                        "sec-gpc": "1",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36"
                    }
                }).done(function (res) {
                    let armyList = JSON.parse(res.getBody('latin1')).armyListText
                    team_Json[teamName].push({"firstName": firstName, "lastName": lastName, "list": armyList})
                    console.log(armyList)
                    console.log(i)
                    if (i === json_body.active.length - 1) {
                        console.log("last")
                        for (let [tName, tArr] of team_Json.entries()) {
                            console.log(tName)
                            doc.text(tName, {align: "center"})
                            doc.addPage()
                            for (let tPlayer of tArr) {
                                doc.text(tPlayer.firstName,10, 10, {align: "center"})
                                doc.text(tPlayer.lastName, 10,30, {align: "center"})
                                doc.text(tPlayer.list, 10, 10)
                            }
                        }
                        doc.save("./bcp.pdf")
                    }
                })
                //}, Math.floor(Math.random() * 1501))

                await new Promise(resolve => setTimeout(resolve, 700 + Math.floor(Math.random() * 12001)))

            }

        })
    })

})