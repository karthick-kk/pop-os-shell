#!/usr/bin/gjs --module

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=3.0';
import Gdk from 'gi://Gdk?version=3.0';

const EXT_PATH_DEFAULTS = [
    GLib.get_home_dir() + "/.local/share/gnome-shell/extensions/",
    "/usr/share/gnome-shell/extensions/"
];
const DEFAULT_HINT_COLOR = 'rgba(251, 184, 108, 1)';

function getExtensionPath(uuid: string) {
    for (const path of EXT_PATH_DEFAULTS) {
        const file = Gio.File.new_for_path(path + uuid);
        if (file.query_exists(null)) {
            return file;
        }
    }
    return null;
}

function getSettings(schema: string) {
    const extensionPath = getExtensionPath("pop-shell@system76.com");
    if (!extensionPath)
        throw new Error('getSettings() can only be called when extension is available');

    const GioSSS = Gio.SettingsSchemaSource;
    const schemaDir = extensionPath.get_child('schemas');

    const schemaSource = schemaDir.query_exists(null) ?
        GioSSS.new_from_directory(schemaDir.get_path(), GioSSS.get_default(), false) :
        GioSSS.get_default();

    const schemaObj = schemaSource.lookup(schema, true);

    if (!schemaObj) {
        throw new Error("Schema " + schema + " could not be found for extension ");
    }
    return new Gio.Settings({ settings_schema: schemaObj });
}

function launch_color_dialog() {
    const popshell_settings = getSettings("org.gnome.shell.extensions.pop-shell");

    const color_dialog = new Gtk.ColorChooserDialog({
        title: "Choose Color"
    });
    color_dialog.show_editor = true;
    color_dialog.show_all();

    const rgba = new Gdk.RGBA();
    if (rgba.parse(popshell_settings.get_string("hint-color-rgba"))) {
        color_dialog.set_rgba(rgba);
    } else {
        rgba.parse(DEFAULT_HINT_COLOR);
        color_dialog.set_rgba(rgba);
    }

    const response = color_dialog.run();

    if (response === Gtk.ResponseType.OK) {
        popshell_settings.set_string("hint-color-rgba", color_dialog.get_rgba().to_string());
        Gio.Settings.sync();
    }
    
    color_dialog.destroy();
}

Gtk.init(null);
launch_color_dialog();
