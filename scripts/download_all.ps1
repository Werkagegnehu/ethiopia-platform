$items = @(
  @{ slug = "addis-ababa"; file = "addis-ababa.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Meskel_Square%2C_Addis_Ababa.jpg/1280px-Meskel_Square%2C_Addis_Ababa.jpg" },
  @{ slug = "lalibela"; file = "lalibela.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Bete_Giyorgis_01.jpg/1280px-Bete_Giyorgis_01.jpg" },
  @{ slug = "bahir-dar"; file = "bahir-dar.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Blue_Nile_Bahir_Dar.jpg/1280px-Blue_Nile_Bahir_Dar.jpg" },
  @{ slug = "hawassa"; file = "hawassa.png"; url = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Awassa%2C_2016.png" },
  @{ slug = "jimma"; file = "jimma.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/0/04/Abbajifar_palace_from_Jimma-september_2022.jpg" },
  @{ slug = "arba-minch"; file = "arba-minch.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Monument_in_Arba_Minch.jpg/1280px-Monument_in_Arba_Minch.jpg" },
  @{ slug = "harar"; file = "harar.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/4/4a/City_Gate%2C_Harar_Jugol_%2814464345823%29.jpg" },
  @{ slug = "bishoftu"; file = "bishoftu.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Lac_Babogaya_at_dawn_Bishoftu_122017.jpg/1280px-Lac_Babogaya_at_dawn_Bishoftu_122017.jpg" },
  @{ slug = "adama"; file = "adama.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/AdamaHotels.jpg/1280px-AdamaHotels.jpg" },
  @{ slug = "dire-dawa"; file = "dire-dawa.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Dire_Dawa_Station_%28cropped%29.jpg/1280px-Dire_Dawa_Station_%28cropped%29.jpg" },
  @{ slug = "mekelle"; file = "mekelle.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/ET_Mekele_asv2018-01_img19_pano_from_Choma_%28cropped%29.jpg/1280px-ET_Mekele_asv2018-01_img19_pano_from_Choma_%28cropped%29.jpg" },
  @{ slug = "gondar"; file = "gondar.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Fasilides_Palace_01.jpg/1280px-Fasilides_Palace_01.jpg" },
  @{ slug = "dessie"; file = "dessie.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Dessie_TosssaView.JPG/1280px-Dessie_TosssaView.JPG" },
  @{ slug = "shashamane"; file = "shashamane.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Shashemene.jpg/1280px-Shashemene.jpg" },
  @{ slug = "dilla"; file = "dilla.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/4/4b/Dilla_University.jpg" },
  @{ slug = "wolaita-sodo"; file = "wolaita-sodo.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/5/5d/Wolayta_Sodo_Tona_Roundabout.jpg" },
  @{ slug = "nekemte"; file = "nekemte.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/7/7d/Nekemte_city.jpg" },
  @{ slug = "jijiga"; file = "jijiga.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/8/89/Jijiga.jpg" },
  @{ slug = "debre-markos"; file = "debre-markos.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/DebreMarkos3.jpg/1280px-DebreMarkos3.jpg" },
  @{ slug = "debre-birhan"; file = "debre-birhan.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Debre_Birham_%283%29.jpg/1280px-Debre_Birham_%283%29.jpg" },
  @{ slug = "assosa"; file = "assosa.jpg"; url = "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Asosa%2C_Ethiopia_-_panoramio.jpg/1280px-Asosa%2C_Ethiopia_-_panoramio.jpg" }
)

$targetDir = Join-Path $PSScriptRoot "..\public\images\cities"
if (!(Test-Path $targetDir)) {
  New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
}

$ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"

foreach ($it in $items) {
  $dest = Join-Path $targetDir $it.file
  if (Test-Path $dest) {
    $sz = (Get-Item $dest).Length
    if ($sz -gt 5000) {
      Write-Host "[EXISTS] $($it.slug): $sz bytes"
      continue
    }
  }

  Write-Host "[FETCHING] $($it.slug) from $($it.url)..."
  & curl.exe -s -L --connect-timeout 10 --max-time 40 -A $ua -e "https://en.wikipedia.org/" $it.url -o $dest

  if (Test-Path $dest) {
    $sz = (Get-Item $dest).Length
    if ($sz -gt 5000) {
      Write-Host "[OK] $($it.slug): $sz bytes"
    } else {
      Write-Host "[FAILED/TOO SMALL] $($it.slug): $sz bytes"
      Remove-Item $dest -Force -ErrorAction SilentlyContinue
    }
  } else {
    Write-Host "[ERROR] Could not save $($it.slug)"
  }

  Start-Sleep -Seconds 1
}

Write-Host "Completed download loop."
Get-ChildItem $targetDir | Select-Object Name, Length
