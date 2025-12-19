function SCORM_API() {
    this.api = null;
    this.isInitialized = false;

    this.initialize = function() {
        if (this.api == null) {
            this.api = this.getAPI();
        }
        if (this.api != null) {
            this.isInitialized = this.api.Initialize("");
        }
        return this.isInitialized;
    };

    this.getAPI = function() {
        var api = null;
        if (window.parent) {
            if (window.parent.API) {
                api = window.parent.API;
            } else if (window.parent.frames.length > 0) {
                for (var i = 0; i < window.parent.frames.length; i++) {
                    if (window.parent.frames[i].API) {
                        api = window.parent.frames[i].API;
                        break;
                    }
                }
            }
        }
        return api;
    };

    this.setValue = function(name, value) {
        if (this.isInitialized) {
            return this.api.SetValue(name, value);
        }
        return false;
    };

    this.getValue = function(name) {
        if (this.isInitialized) {
            return this.api.GetValue(name);
        }
        return null;
    };

    this.commit = function() {
        if (this.isInitialized) {
            return this.api.Commit("");
        }
        return false;
    };

    this.quit = function() {
        if (this.isInitialized) {
            this.api.Terminate("");
            this.isInitialized = false;
        }
    };
}

var scorm = new SCORM_API();